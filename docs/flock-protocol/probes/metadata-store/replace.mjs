/**
 * @file Exercise replacement with a cursor and a scan race.
 *
 * The replay driver calls replace with a fresh reader and durable history.
 * This helper belongs to the synthetic metadata probes. It performs no
 * work on import. Run the corresponding probe to capture observations.
 */
const id = 'session-a';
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

export async function replace(repo, note, { position, history, LoroRepo, final }) {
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
