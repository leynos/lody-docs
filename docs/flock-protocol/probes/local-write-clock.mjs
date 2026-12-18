/**
 * @file Black-box probe: which clock does `@loro-dev/flock-wasm` 0.5.0 give a
 * local write?
 *
 * The probe calls only the package's published entry point, passes only public
 * arguments and reads only public outputs. It never reads the package's
 * implementation. It also carries an independent statement of the allocation
 * rule (`predictWrite`), written from the observations, and checks every
 * observed clock against it.
 *
 * Run it from a scratch project that has the pinned package installed:
 *
 *     mkdir flock-probe && cd flock-probe && npm init -y
 *     npm install --ignore-scripts --save-exact @loro-dev/flock-wasm@0.5.0
 *     node /path/to/lody-docs/docs/flock-protocol/probes/local-write-clock.mjs \
 *       > results-local-write-clock.json
 *
 * The package is resolved from the working directory, so nothing is added to
 * this repository's dependencies. The exit status is non-zero when any
 * observation disagrees with the rule.
 */

import {
  FAR_FUTURE,
  T0,
  createContext,
  installWallClock,
  loadPackage,
  restoreWallClock,
  runReopenChild,
  setWall,
} from './local-write-clock/harness.mjs';
import { addGroupingCases } from './local-write-clock/cases-grouping.mjs';
import { addLimitsCases } from './local-write-clock/cases-limits.mjs';
import { addStateCases } from './local-write-clock/cases-state.mjs';
import { addTimeCases } from './local-write-clock/cases-time.mjs';
import { runReplay } from './local-write-clock/replay.mjs';
import { exitStatus, render, summarize } from './local-write-clock/report.mjs';

/** Define every case, in the order the results list them. */
function defineCases(Flock) {
  const cases = [];
  const add = (id, title, run) => cases.push({ id, title, run });
  addTimeCases(add);
  addGroupingCases(add);
  addStateCases(add);
  addLimitsCases(add, Flock);
  return cases;
}

/** Run every case and the replay, print the results, and set the exit status. */
async function main() {
  installWallClock();
  try {
    const { Flock, description } = loadPackage();
    const results = [];
    for (const { id, title, run } of defineCases(Flock)) {
      const steps = [];
      setWall(T0);
      await run(createContext(Flock, steps));
      results.push({ id, title, steps });
    }
    const replay = runReplay(Flock, 20_261_217, 4000);
    const summary = summarize(results, replay);
    const document = {
      probe: 'local-write-clock',
      package: description,
      runtime: { node: process.version },
      constants: { T0, FAR_FUTURE },
      notes: [
        'Clock text is "physicalTime,logicalCounter,peerId", as exportJson() gives it.',
        'Date.now() is replaced before the package loads; "wall" is the value it returns.',
        '"predicted" comes from predictWrite() in the probe source, not from the package.',
        'maxPhysicalTime is a diagnostic reading of getMaxPhysicalTime().',
        '"wallReads" counts the calls made to Date.now() while the write ran.',
      ],
      summary,
      replay,
      cases: results,
    };
    process.stdout.write(render(document));
    process.exitCode = exitStatus(summary);
  } finally {
    restoreWallClock();
  }
}

if (process.argv.includes('--reopen')) {
  runReopenChild();
} else {
  main().catch((error) => {
    process.stderr.write(`${error.stack ?? error}\n`);
    process.exitCode = 2;
  });
}
