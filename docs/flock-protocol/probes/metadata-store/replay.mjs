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
  const nonempty = Array.isArray(tuple) && tuple.length > 0;
  if (!nonempty || !tuple.every((part) => typeof part === 'string')) {
    throw new Error('invalid scripted key');
  }
  const clock = isObject(value) ? value.c : undefined;
  if (typeof clock !== 'string' || !/^[0-9]+,[0-9]+,.+$/u.test(clock)) {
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

function decodeLog(traffic) {
  const records = traffic.filter((t) => t.method === 'POST').map((t) => decode(t.body));
  let end = 0;
  for (const record of records) {
    record.start = end;
    end += record.bytes;
  }
  return { records, end };
}

function guardedReader(LoroRepo, attempts, authored) {
  return async () => {
    const repo = await LoroRepo.create({});
    guard(repo, attempts);
    repo.watch((e) => {
      if (e.by === 'local') authored.push(e);
    });
    return repo;
  };
}

const id = 'session-a';

function recorder(repo, trace, worker) {
  return async (action, condition = 'online', response = undefined) => {
    const { position, history, steps } = trace;
    const f = repo.getMeta();
    const view = repo.observeDocs(() => {});
    view.unsubscribe();
    steps.push({
      action,
      interruption: worker === 1 && trace.interruption,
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
  };
}

async function reconnect(note, { stream, cursor: from, end }) {
  await note('disconnect', 'offline');
  for (const response of [
    { stream, from, next: end, upToDate: false },
    { stream, from: from + 1, next: end, upToDate: true },
    { stream, from, next: end, upToDate: true },
  ]) {
    await note('scripted reconnect', revalidate({ stream, cursor: from, end }, response), response);
  }
  await note('scripted 410 without covering snapshot', 'expired');
}

async function initial(repo, note, trace) {
  const { position, history, records, steps, reader } = trace;
  await note('interrupt before storing');
  for (const record of records) {
    history.push(structuredClone(record));
    position.durable += record.bytes;
    await note('store contiguous bytes then interrupt before import');
    repo.getMeta().importJson(record.update);
    position.applied = position.durable;
    await note('import before scan');
    position.projected = position.applied;
    await note('publish before checkpoint');
    position.cursor = position.durable;
    await note('checkpoint');
  }
  const restarts = [];
  for (const step of steps) restarts.push(await restart(reader, step, records));
  trace.interruption = false;
  const final = repo.getMeta().exportJson();
  await reconnect(note, steps.at(-1));
  return { final, restarts };
}

async function interleave(LoroRepo, final, target) {
  const late = await LoroRepo.create({});
  try {
    late.getMeta().setPeerId('late');
    late.getMeta().importJson(final);
    await late.upsertDocMeta(id, { interleaved: true });
    const additional = late.getMeta().exportJson();
    target.importJson(additional);
    return additional;
  } finally {
    await late.destroy();
  }
}

async function replace(repo, note, { position, history, LoroRepo, final }) {
  position.durable = position.applied = position.projected = 0;
  await note('replacement with cursor only');
  position.cursor = 0;
  repo.getMeta().importJson(history.at(-1).update);
  await note('last item alone despite high vector');
  for (const record of history) repo.getMeta().importJson(record.update);
  position.durable = position.applied = position.end;
  await note('recover complete log including duplicate');
  const changes = [];
  const staleScan = await repo.getDocMeta(id);
  const view = repo.observeDocs((e) => changes.push(e));
  try {
    position.projected = position.end;
    await note('observe snapshot with subscription');
    const additional = await interleave(LoroRepo, final, repo.getMeta());
    const after = await repo.getDocMeta(id);
    return {
      snapshot: view.snapshot,
      watermark: view.watermark,
      changes,
      staleScan,
      additional,
      after,
    };
  } finally {
    view.unsubscribe();
  }
}

async function rescan(repo, note, { position, history }) {
  position.applied = position.projected = 0;
  await note('replacement with durable bytes');
  for (const record of history) repo.getMeta().importJson(record.update);
  position.applied = position.projected = position.end;
  await note('replay and rescan');
  await note('switch to unsupported protection', 'protected');
}

async function drive(trace, worker, scenario) {
  const repo = await trace.reader();
  try {
    return await scenario(repo, recorder(repo, trace, worker), trace);
  } finally {
    await repo.destroy();
  }
}

export async function replay(traffic, loader = load) {
  const { LoroRepo } = await loader();
  const { records, end } = decodeLog(traffic);
  const authored = [],
    attempts = [],
    steps = [];
  const detected = await controlWrite(LoroRepo);
  const trace = {
    LoroRepo,
    records,
    steps,
    history: [],
    interruption: true,
    reader: guardedReader(LoroRepo, attempts, authored),
    position: { end, durable: 0, applied: 0, projected: 0, cursor: 0 },
  };
  const { final, restarts } = await drive(trace, 1, initial);
  const handoff = await drive({ ...trace, final }, 2, replace);
  await drive(trace, 3, rescan);
  return { steps, restarts, final, authored, attempts, detected, handoff };
}

/** Validate the single active session and title used in this transport script. */
export function completeViews(steps, writer) {
  const complete = steps.filter((s) => s.status === 'complete');
  return complete.length > 0 && complete.every((s) => matchesWriter(s, writer));
}
