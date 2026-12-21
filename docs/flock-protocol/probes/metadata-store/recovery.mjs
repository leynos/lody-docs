/**
 * @file Exercise replacement and reconnect against the captured synthetic
 * log.
 *
 * Use restart with a fresh reader factory and a recorded checkpoint. The
 * helpers also check reconnect responses and value presence against captured
 * bytes.
 *
 * The replay.mjs driver uses restart and revalidate to separate durable
 * prefixes from current views. The transport entry point uses recoveredAll
 * and distinctions to check replacement and null behaviour.
 */
import { isDeepStrictEqual as equal } from 'node:util';
import { setImmediate as tick } from 'node:timers/promises';

export function revalidate(position, response) {
  if (response.stream !== position.stream || response.from !== position.cursor) return 'blocked';
  if (response.next !== position.end || response.upToDate !== true) return 'stale';
  return position.cursor === position.end ? 'online' : 'blocked';
}

/** Each replacement receives only the durable prefix and its old cursor. */
export async function restart(reader, position, records) {
  const replica = await reader();
  try {
    const source = records.slice(0, position.stored);
    const durable = source.reduce((n, r) => n + r.bytes, 0);
    if (durable !== position.durable) throw new Error('inconsistent stored prefix');
    const f = replica.getMeta();
    for (const r of source) f.importJson(r.update);
    await tick();
    const recovered = f.exportJson();
    const query = await replica.getDocMeta('session-a');
    const resume = records.filter((r) => r.start >= position.cursor);
    for (const r of resume) f.importJson(r.update);
    await tick();
    const view = replica.observeDocs(() => {});
    view.unsubscribe();
    return {
      action: position.action,
      worker: position.worker + 1,
      stream: position.stream,
      durable,
      cursor: position.cursor,
      recovered,
      query,
      prefixCoverage: durable === position.end ? 'through-old-cutoff' : 'partial',
      freshness: 'unverified',
      received: resume.map((r) => r.start),
      raw: f.exportJson(),
      record: await replica.getDocMeta('session-a'),
      scan: view.snapshot,
    };
  } finally {
    await replica.destroy();
  }
}

export function recoveredAll({ steps, restarts, final }) {
  const boundaries = steps.filter((s) => s.interruption);
  if (!boundaries.length || boundaries.length !== restarts.length) return false;
  return restarts.every((r, i) => {
    const s = boundaries[i];
    return equal([r.action, r.durable, r.cursor, r.raw], [s.action, s.durable, s.cursor, final]);
  });
}

/** The transport control deliberately contrasts file null with update null. */
export function distinctions(room, decode) {
  const [, second] = room.traffic.filter((t) => t.method === 'POST');
  const update = decode(second.body).update.entries;
  const key = (name) => JSON.stringify(['m', 'session-a', name]);
  const raw = room.bootstrap.entries;
  const explicit = key('explicit'),
    clear = key('clear');
  return [
    update[explicit]?.d === null,
    typeof update[clear]?.c === 'string',
    !Object.hasOwn(update[clear], 'd'),
    equal(raw[clear], update[clear]),
    equal(raw[explicit], { c: update[explicit].c }),
    raw[key('kept')]?.d === null,
    !Object.hasOwn(raw, key('absent')),
  ].every(Boolean);
}
