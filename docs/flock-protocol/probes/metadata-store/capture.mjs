/**
 * @file Compare immediate and deferred repository queries.
 *
 * Pass capture an open replica, document ID and optional scheduling function.
 * This helper belongs to the synthetic metadata probes. It performs no
 * work on import. Run the corresponding probe to capture observations.
 */
import { setImmediate as tick } from 'node:timers/promises';
export async function capture(repo, id, settle = tick) {
  const f = repo.getMeta();
  const immediate = await repo.getDocMeta(id);
  await settle();
  return {
    id,
    immediate,
    raw: f.exportJson(),
    version: f.version(),
    inclusive: f.inclusiveVersion(),
    record: await repo.getDocMeta(id),
  };
}
