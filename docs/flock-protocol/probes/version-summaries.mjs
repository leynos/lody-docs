/**
 * @file Black-box probe: what do `version()` and `inclusiveVersion()` of
 * `@loro-dev/flock-wasm` 0.5.0 report, and what does `exportJson(from)`
 * select?
 *
 * The probe calls only the package's published entry point, passes only public
 * arguments and reads only public outputs. It never reads the package's
 * implementation. It plays the worked examples of the data model, then runs a
 * seeded randomized comparison of the package with the rules stated
 * independently in `version-summaries/rule.mjs`.
 *
 * Run it from a scratch project that has the pinned package installed:
 *
 *     mkdir flock-probe && cd flock-probe && npm init -y
 *     npm install --ignore-scripts --save-exact @loro-dev/flock-wasm@0.5.0
 *     node /path/to/lody-docs/docs/flock-protocol/probes/version-summaries.mjs \
 *       > results-version-summaries.json
 *
 * The package is resolved from the working directory, so nothing is added to
 * this repository's dependencies. The exit status is 1 when any step
 * disagrees with the documented vectors or winner, or with the rule, and 2
 * when the run itself fails.
 */

import { loadPackage } from './local-write-clock/harness.mjs';
import { runComparison } from './version-summaries/comparison.mjs';
import { EXAMPLES, playExample } from './version-summaries/examples.mjs';
import { exitStatus, summarize } from './version-summaries/report.mjs';

/** The seeds of the randomized comparison. */
const SEEDS = [1, 2, 3, 4, 5];

/** Play the examples and the comparison, print the results, and set the exit status. */
function main() {
  const { Flock, description } = loadPackage();
  const examples = EXAMPLES.map((example) => playExample(Flock, example));
  const comparison = SEEDS.map((seed) => runComparison(Flock, seed));
  const summary = summarize(examples, comparison);
  const document = {
    probe: 'version-summaries',
    package: description,
    runtime: { node: process.version },
    notes: [
      'A vector maps a peer id to { physicalTime, logicalCounter }.',
      '"documented" is what the data model gives for the step: two vectors and, where given, a winner.',
      'A winner is the clock text of the entry a key holds, with its value unless it is a tombstone.',
      '"entryHasData" is whether getEntry() gave data; "getReturnsUndefined" is whether get() gave undefined.',
      'A tombstone has entryHasData false and getReturnsUndefined true; any other mixture disagrees.',
      '"reported" is what version() and inclusiveVersion() returned, and the winner that was read.',
      '"computed" comes from the rule module in the probe source, not from the package.',
      'The comparison draws its steps from a seeded generator, so a seed repeats exactly.',
    ],
    summary,
    comparison,
    examples,
  };
  process.stdout.write(`${JSON.stringify(document, null, 2)}\n`);
  process.exitCode = exitStatus(summary);
}

try {
  main();
} catch (error) {
  process.stderr.write(`${error instanceof Error ? (error.stack ?? error.message) : error}\n`);
  process.exitCode = 2;
}
