/** @file Synthetic transport, reference imports and policy traces. */
import { isDeepStrictEqual as equal } from 'node:util';
import { report } from './metadata-store/common.mjs';
import { room, ahead } from './metadata-store/wire.mjs';
import { replay, decode } from './metadata-store/replay.mjs';
function matches({ writer, reader, traffic, bootstrap, beforeLive }) {
  const snapshot = traffic.find((t) => t.pathname?.includes('/snapshot/'));
  const updates = traffic.filter((t) => t.method === 'POST').map((t) => decode(t.body));
  if (!snapshot) return false;
  return (
    equal(writer, reader) &&
    equal(bootstrap, beforeLive) &&
    updates.length === 3 &&
    Buffer.from(snapshot.body, 'base64').subarray(0, 4).toString() === 'FLK2'
  );
}
const original = globalThis.fetch;
process.exitCode = await report(
  'metadata-transport',
  async () => {
    try {
      const meta = await room(false);
      return {
        meta,
        named: await room(true),
        ahead: await ahead(),
        simulation: await replay(meta.traffic),
      };
    } finally {
      globalThis.fetch = original;
    }
  },
  ({ meta, named, ahead, simulation }) =>
    [
      matches(meta),
      matches(named),
      ahead.traffic.some((t) => t.method === 'POST'),
      equal(simulation.final, meta.writer),
      equal(simulation.detected, ['restoreDoc']),
      simulation.authored.length === 0,
      simulation.attempts.length === 0,
      simulation.steps
        .filter((s) => s.status === 'complete')
        .every((s) => equal(s.raw, meta.writer)),
    ].every(Boolean),
);
