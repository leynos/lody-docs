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
 *     node /path/to/lody-docs/docs/flock-protocol/probes/local-write-clock.cjs \
 *       > results-local-write-clock.json
 *
 * The package is resolved from the working directory, so nothing is added to
 * this repository's dependencies. The exit status is non-zero when any
 * observation disagrees with the rule.
 */

const {
  FAR_FUTURE,
  T0,
  createContext,
  installWallClock,
  loadPackage,
  restoreWallClock,
  runReopenChild,
  setWall,
} = require('./local-write-clock/harness.cjs');
const { addGroupingCases } = require('./local-write-clock/cases-grouping.cjs');
const { addLimitsCases } = require('./local-write-clock/cases-limits.cjs');
const { addStateCases } = require('./local-write-clock/cases-state.cjs');
const { addTimeCases } = require('./local-write-clock/cases-time.cjs');
const { runReplay } = require('./local-write-clock/replay.cjs');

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

// ---------------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------------

/** Render the results with one recorded step per line. */
function render(document) {
  const { cases, ...head } = document;
  const lines = ['{'];
  for (const [key, value] of Object.entries(head)) {
    lines.push(`  ${JSON.stringify(key)}: ${JSON.stringify(value)},`);
  }
  lines.push('  "cases": [');
  cases.forEach((entry, caseIndex) => {
    lines.push('    {');
    lines.push(`      "id": ${JSON.stringify(entry.id)},`);
    lines.push(`      "title": ${JSON.stringify(entry.title)},`);
    lines.push('      "steps": [');
    entry.steps.forEach((step, stepIndex) => {
      const comma = stepIndex === entry.steps.length - 1 ? '' : ',';
      lines.push(`        ${JSON.stringify(step)}${comma}`);
    });
    lines.push('      ]');
    lines.push(caseIndex === cases.length - 1 ? '    }' : '    },');
  });
  lines.push('  ]');
  lines.push('}');
  return `${lines.join('\n')}\n`;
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
    const writes = results.flatMap((entry) => entry.steps.filter((step) => 'agrees' in step));
    const disagreeing = writes.filter((step) => !step.agrees).length;
    const wallReads = (steps) => steps.reduce((total, step) => total + step.wallReads, 0);
    const timed = writes.filter((step) => step.now !== 'omitted');
    const untimed = writes.filter((step) => step.now === 'omitted');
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
      summary: {
        cases: results.length,
        localWrites: writes.length,
        writesDisagreeingWithRule: disagreeing,
        writesWithExplicitTimestamp: timed.length,
        wallClockReadsByWritesWithExplicitTimestamp: wallReads(timed),
        writesWithNoTimestamp: untimed.length,
        wallClockReadsByWritesWithNoTimestamp: wallReads(untimed),
        replayDisagreements: replay.disagreements.length,
      },
      replay,
      cases: results,
    };
    process.stdout.write(render(document));
    if (disagreeing > 0 || replay.disagreements.length > 0) {
      process.exitCode = 1;
    }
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
