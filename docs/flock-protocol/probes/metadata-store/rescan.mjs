/**
 * @file Replay durable history on the last replacement worker.
 *
 * Call rescan from the driver after the interrupted scan scenario.
 * This helper belongs to the synthetic metadata probes. It performs no
 * work on import. Run the corresponding probe to capture observations.
 */
export async function rescan(repo, note, { position, history }) {
  position.applied = position.projected = 0;
  await note('replacement with durable bytes');
  for (const record of history) repo.getMeta().importJson(record.update);
  position.applied = position.projected = position.end;
  await note('replay and rescan');
  await note('switch to unsupported protection', 'protected');
}
