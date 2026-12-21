/**
 * @file Validate the single-session projections in the scripted transport room.
 *
 * replay.mjs checks complete steps with matchesWriter. The transport probe
 * and its tests use recoveredAll to compare each replacement with the
 * applied prefix and the final writer independently. The query precedes
 * resume, while record and scan follow it.
 */
import { isDeepStrictEqual as equal } from 'node:util';

/** Expected projection for the scripted single-title transport room. */
function titleRecord(raw) {
  const title = raw.entries['["m","session-a","title"]']?.d;
  if (typeof title !== 'string' || raw.entries['["e","session-a"]']?.d !== true) return undefined;
  return { meta: { title }, deleted: false };
}

export function matchesWriter(view, writer) {
  const record = titleRecord(writer);
  if (!record) return false;
  const scan = [{ docId: 'session-a', ...record }];
  return equal([view.raw, view.record, view.scan], [writer, record, scan]);
}

function matchesPrefix(r, checkpoint, stored) {
  if (!checkpoint || !equal(r.recovered, checkpoint.raw)) return false;
  if (stored) {
    const prefix = titleRecord(checkpoint.raw);
    return prefix !== undefined && equal(r.query, prefix);
  }
  // The JSON reporter marks undefined explicitly. Live calls retain it.
  return (
    Object.hasOwn(r, 'query') && (r.query === undefined || equal(r.query, { $undefined: true }))
  );
}

export function recoveredAll({ steps, restarts }, writer) {
  const boundaries = steps.filter((s) => s.interruption);
  if (!boundaries.length || boundaries.length !== restarts.length) return false;
  return restarts.every((r, i) => {
    const s = boundaries[i];
    const checkpoint = boundaries.find((step) => step.applied === s.durable);
    return (
      matchesPrefix(r, checkpoint, s.stored) &&
      matchesWriter(r, writer) &&
      equal([r.action, r.durable, r.cursor], [s.action, s.durable, s.cursor])
    );
  });
}
