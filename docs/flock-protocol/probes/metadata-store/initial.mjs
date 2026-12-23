/**
 * @file Record interruption boundaries and scripted reconnects.
 *
 * The replay driver calls initial with a reader, recorder and trace.
 * This helper belongs to the synthetic metadata probes. It performs no
 * work on import. Run the corresponding probe to capture observations.
 */
import { restart, revalidate } from './recovery.mjs';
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

export async function initial(repo, note, trace) {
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
