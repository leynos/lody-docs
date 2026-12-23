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
 * common.mjs for loading and initial.mjs for replacement and reconnect.
 */
import { matchesWriter } from './views.mjs';
import { load } from './common.mjs';
import { statusOf } from './coverage.mjs';
import { decodeLog } from './decode.mjs';
import { guard, controlWrite } from './guard.mjs';
import { initial } from './initial.mjs';
import { replace } from './replace.mjs';
import { rescan } from './rescan.mjs';
export { statusOf };
export { decode } from './decode.mjs';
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
