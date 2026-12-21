/**
 * @file Capture synthetic traffic, reference imports and policy traces.
 *
 * Run with Node from the pinned scratch project. This entry point replaces
 * fetch during the experiment and emits both traffic and reader traces.
 *
 * The matches check compares room captures from wire.mjs before and after
 * live delivery. The report from common.mjs includes observer.mjs controls
 * and replay.mjs results checked by recovery.mjs. This executable exports no
 * API.
 */
import { recoveredAll } from './metadata-store/views.mjs';
import { isDeepStrictEqual as equal } from 'node:util';
import { observe } from './metadata-store/observer.mjs';
import { distinctions } from './metadata-store/recovery.mjs';
import { report } from './metadata-store/common.mjs';
import { room, ahead } from './metadata-store/wire.mjs';
import { replay, decode, completeViews } from './metadata-store/replay.mjs';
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
      const ordinary = await ahead();
      const observer = await observe(ordinary.restored, meta.writer);
      return {
        meta,
        observer,
        nullable: await room(false, true),
        named: await room(true),
        ahead: ordinary,
        simulation: await replay(meta.traffic),
      };
    } finally {
      globalThis.fetch = original;
    }
  },
  ({ meta, named, ahead, simulation, observer, nullable }) =>
    [
      matches(meta),
      distinctions(nullable, decode),
      recoveredAll(simulation, meta.writer),
      observer.attempted.length === 0,
      equal(observer.calls, ['restoreDoc']),
      equal(observer.initial.entries, {}),
      observer.events
        .filter((e) => e.stage !== 'local-control')
        .every((e) => e.event.by !== 'local'),
      observer.events.some((e) => e.stage === 'local-control' && e.event.by === 'local'),
      observer.traffic.filter((t) => t.stage !== 'control').every((t) => t.status === 200),
      observer.traffic.filter((t) => t.status === 403).length === 4,
      matches(named),
      ahead.traffic.some((t) => t.method === 'POST'),
      equal(simulation.final, meta.writer),
      equal(simulation.detected, ['restoreDoc']),
      simulation.authored.length === 0,
      simulation.attempts.length === 0,
      completeViews(simulation.steps, meta.writer),
    ].every(Boolean),
);
