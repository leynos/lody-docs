/**
 * @file Replay captured POST bodies for a synthetic consumer. Offsets are synthetic
 * byte counts.
 *
 * Pass captured requests to replay to exercise a synthetic catalogue reader.
 * Tests can use the coverage and projection checks without installing the
 * reference packages.
 *
 * The metadata-transport.mjs entry point calls replay, decode and
 * completeViews. The statusOf function classifies coverage. The reader uses
 * common.mjs for loading and recovery.mjs for replacement and reconnect.
 */
import { matchesWriter } from './views.mjs';
import { restart, revalidate } from './recovery.mjs';
import { load } from './common.mjs';

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/** Only the tuple keys and clock forms used in these scripted rooms. */
function checkEntry([key, value]) {
  const tuple = JSON.parse(key);
  if (!Array.isArray(tuple) || !tuple.length || !tuple.every((part) => typeof part === 'string')) {
    throw new Error('invalid scripted key');
  }
  if (!isObject(value) || typeof value.c !== 'string' || !/^[0-9]+,[0-9]+,.+$/u.test(value.c)) {
    throw new Error('invalid scripted entry');
  }
}

export function decode(body) {
  const bytes = Buffer.from(body, 'base64');
  if (bytes.readUInt32BE() !== bytes.length - 4) throw new Error('incomplete or multiple items');
  const update = JSON.parse(bytes.subarray(4).toString());
  if (!isObject(update) || update.version !== 0) throw new Error('unsupported version');
  if (!isObject(update.entries)) throw new Error('invalid entries');
  for (const pair of Object.entries(update.entries)) checkEntry(pair);
  return { bytes: bytes.length, update };
}

/** A decision for the synthetic contiguous log only. */
export function statusOf({ durable, applied, projected, end, cursor }, condition) {
  if (condition === 'protected') return 'unsupported';
  if (condition === 'expired' || cursor > durable) return 'blocked';
  if (condition === 'blocked') return 'blocked';
  if (condition !== 'online') return 'stale';
  return [durable, applied, projected].every((n) => n === end) ? 'complete' : 'partial';
}

function guard(repo, attempts) {
  for (const method of [
    'upsertDocMeta',
    'deleteDoc',
    'restoreDoc',
    'joinMetaRoom',
    'openFlockDoc',
  ]) {
    repo[method] = () => {
      attempts.push(method);
      throw new Error('prohibited observer call');
    };
  }
}

async function controlWrite(LoroRepo) {
  const control = await LoroRepo.create({});
  const detected = [];
  guard(control, detected);
  try {
    await control.restoreDoc('machine-deleted');
  } catch (error) {
    if (error.message !== 'prohibited observer call') throw error;
  } finally {
    await control.destroy();
  }
  return detected;
}

export async function replay(traffic) {
  const { LoroRepo } = await load();
  const records = traffic.filter((t) => t.method === 'POST').map((t) => decode(t.body));
  const end = records.reduce((n, r) => n + r.bytes, 0);
  let start = 0;
  for (const record of records) {
    record.start = start;
    start += record.bytes;
  }
  const steps = [],
    restarts = [];
  let interruption = true;
  const history = [];
  const authored = [],
    attempts = [];
  const detected = await controlWrite(LoroRepo);
  async function reader() {
    const r = await LoroRepo.create({});
    guard(r, attempts);
    r.watch((e) => {
      if (e.by === 'local') authored.push(e);
    });
    return r;
  }
  let repo = await reader();
  let durable = 0,
    applied = 0,
    projected = 0,
    cursor = 0,
    worker = 1;
  const id = 'session-a';
  async function note(action, condition = 'online', response = undefined) {
    const f = repo.getMeta();
    const position = { end, durable, applied, projected, cursor };
    const view = repo.observeDocs(() => {});
    view.unsubscribe();
    steps.push({
      action,
      interruption,
      stored: history.length,
      response,
      condition,
      status: statusOf(position, condition),
      stream: 'w:meta',
      worker,
      ...position,
      raw: f.exportJson(),
      version: f.version(),
      inclusive: f.inclusiveVersion(),
      record: await repo.getDocMeta(id),
      scan: view.snapshot,
    });
  }
  await note('interrupt before storing');
  for (const record of records) {
    history.push(structuredClone(record));
    durable += record.bytes;
    await note('store contiguous bytes then interrupt before import');
    repo.getMeta().importJson(record.update);
    applied = durable;
    await note('import before scan');
    projected = applied;
    await note('publish before checkpoint');
    cursor = durable;
    await note('checkpoint');
  }
  for (const step of steps) restarts.push(await restart(reader, step, records));
  interruption = false;
  const final = repo.getMeta().exportJson();
  await note('disconnect', 'offline');
  const boundary = steps.at(-1);
  const from = boundary.cursor;
  const stream = 'w:meta';
  for (const response of [
    { stream, from, next: end, upToDate: false },
    { stream, from: from + 1, next: end, upToDate: true },
    { stream, from, next: end, upToDate: true },
  ]) {
    await note('scripted reconnect', revalidate(boundary, response), response);
  }
  await note('scripted 410 without covering snapshot', 'expired');
  await repo.destroy();
  repo = await reader();
  worker++;
  durable = applied = projected = 0;
  await note('replacement with cursor only');
  cursor = 0;
  repo.getMeta().importJson(records.at(-1).update);
  await note('last item alone despite high vector');
  for (const record of history) repo.getMeta().importJson(record.update);
  durable = applied = end;
  await note('recover complete log including duplicate');
  const changes = [];
  const staleScan = await repo.getDocMeta(id);
  const view = repo.observeDocs((e) => changes.push(e));
  projected = end;
  await note('observe snapshot with subscription');
  const late = await LoroRepo.create({});
  late.getMeta().setPeerId('late');
  late.getMeta().importJson(final);
  await late.upsertDocMeta(id, { interleaved: true });
  const additional = late.getMeta().exportJson();
  repo.getMeta().importJson(additional);
  await late.destroy();
  const after = await repo.getDocMeta(id);
  view.unsubscribe();
  await repo.destroy();
  repo = await reader();
  worker++;
  applied = projected = 0;
  await note('replacement with durable bytes');
  for (const record of history) repo.getMeta().importJson(record.update);
  applied = projected = end;
  await note('replay and rescan');
  await note('switch to unsupported protection', 'protected');
  await repo.destroy();
  return {
    steps,
    restarts,
    final,
    authored,
    attempts,
    detected,
    handoff: {
      snapshot: view.snapshot,
      watermark: view.watermark,
      changes,
      staleScan,
      additional,
      after,
    },
  };
}

/** Validate the single active session and title used in this transport script. */
export function completeViews(steps, writer) {
  const complete = steps.filter((s) => s.status === 'complete');
  return complete.length > 0 && complete.every((s) => matchesWriter(s, writer));
}
