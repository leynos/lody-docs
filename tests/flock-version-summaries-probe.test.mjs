/**
 * @file Tests for the version summaries probe. They run the probe's own code
 * against a stand-in replica, and check that the committed results follow
 * from what they record. They cannot show what the package does; only a probe
 * run can.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { runComparison } from '../docs/flock-protocol/probes/version-summaries/comparison.mjs';
import {
  EXAMPLES,
  expand,
  playExample,
} from '../docs/flock-protocol/probes/version-summaries/examples.mjs';
import { exitStatus, summarize } from '../docs/flock-protocol/probes/version-summaries/report.mjs';
import { sameVector } from '../docs/flock-protocol/probes/version-summaries/rule.mjs';
import { createFakeFlock } from './flock-version-summaries-fake.mjs';

const PROBES = fileURLToPath(new URL('../docs/flock-protocol/probes/', import.meta.url));
const SMALL = { runs: 40, stepsPerRun: 60 };
const FAULTS = /** @type {const} */ (['forgets-losers', 'counts-overwritten', 'exports-equal']);

describe('the worked examples', () => {
  it('agree with a stand-in that follows the rules, at every step', () => {
    for (const example of EXAMPLES) {
      const played = playExample(createFakeFlock(), example);
      assert.equal(
        played.steps.length,
        example.steps.length,
        `${example.id}: every step of the example must be recorded`,
      );
      for (const step of played.steps) {
        assert.equal(
          step.agrees,
          true,
          `${example.id}: a stand-in that follows the rules must give the documented vectors: ${JSON.stringify(step)}`,
        );
      }
    }
  });

  it('record a disagreement for a stand-in that counts overwritten records', () => {
    const steps = EXAMPLES.flatMap(
      (example) => playExample(createFakeFlock('counts-overwritten'), example).steps,
    );
    assert.ok(
      steps.some((step) => !step.agrees),
      'a version() that counts overwritten records must fail at least one example step',
    );
  });

  it('record the winner of the key, and a disagreement when it is not the documented one', () => {
    const [, table] = EXAMPLES;
    const played = playExample(createFakeFlock(), table).steps;
    assert.deepEqual(
      played[5].reported.winner,
      { key: ['k'], clock: '102,0,C', entryHasData: false, getReturnsUndefined: true },
      'after the delete the key must hold a tombstone: a clock, no data, and no value from get()',
    );
    assert.deepEqual(
      played[3].reported.winner,
      { key: ['k'], clock: '101,0,B', entryHasData: true, getReturnsUndefined: false, value: 'b1' },
      'a key that holds a value must be recorded with its data, and with the value get() returns',
    );
    const altered = {
      ...table,
      steps: table.steps.map((step, index) =>
        index === 5 ? { ...step, winner: { key: ['k'], clock: '102,0,C', value: 'b1' } } : step,
      ),
    };
    assert.deepEqual(
      playExample(createFakeFlock(), altered).steps.map((step) => step.agrees),
      [true, true, true, true, true, false, true, true],
      'only the step whose documented winner is wrong must disagree',
    );
  });

  it('do not take an entry with data for a tombstone when get() returns undefined', () => {
    const [, table] = EXAMPLES;
    const played = playExample(createFakeFlock('keeps-deleted-data'), table).steps;
    assert.deepEqual(
      played[5].reported.winner,
      { key: ['k'], clock: '102,0,C', entryHasData: true, getReturnsUndefined: true },
      'the record must keep apart what getEntry() and get() each returned',
    );
    assert.equal(
      played[5].agrees,
      false,
      'an entry that still has data must not agree with a documented tombstone',
    );
    assert.equal(
      JSON.parse(JSON.stringify(played[5].reported.winner)).entryHasData,
      true,
      'the distinction must survive being written to the results file',
    );
  });

  it('record a disagreement for a stand-in that forgets losing records', () => {
    const example = {
      id: 'LOSER',
      title: 'An import that loses its key',
      steps: [
        {
          replica: 'P',
          op: 'put',
          key: ['k'],
          value: 1,
          now: 150,
          version: { P: [150, 0] },
          inclusive: { P: [150, 0] },
        },
        {
          replica: 'R',
          op: 'put',
          key: ['k'],
          value: 2,
          now: 200,
          version: { R: [200, 0] },
          inclusive: { R: [200, 0] },
        },
        {
          replica: 'R',
          op: 'import',
          from: ['P'],
          version: { R: [200, 0] },
          inclusive: { P: [150, 0], R: [200, 0] },
        },
      ],
    };
    assert.ok(
      playExample(createFakeFlock(), example).steps.every((step) => step.agrees),
      'a stand-in that follows the rules must count the losing import in inclusiveVersion()',
    );
    const faulty = playExample(createFakeFlock('forgets-losers'), example).steps;
    assert.deepEqual(
      faulty.map((step) => step.agrees),
      [true, true, false],
      'only the import of a losing record must disagree when losers are forgotten',
    );
  });
});

describe('the randomized comparison', () => {
  it('finds no disagreement with a stand-in that follows the rules', () => {
    const result = runComparison(createFakeFlock(), 1, SMALL);
    assert.equal(
      result.disagreementCount,
      0,
      'a stand-in that follows the rules must not disagree',
    );
    assert.deepEqual(result.disagreements, [], 'no disagreement must be kept when none is counted');
    assert.ok(
      result.statesCompared > 0.9 * SMALL.runs * SMALL.stepsPerRun,
      'nearly every step must end in a comparison; only a merge of a replica with itself is skipped',
    );
    assert.ok(
      result.statesWithDifferingSummaries > 0,
      'the comparison must reach states in which the two summaries differ',
    );
  });

  it('repeats exactly for one seed, and differs for another', () => {
    const first = runComparison(createFakeFlock(), 7, SMALL);
    assert.deepEqual(
      runComparison(createFakeFlock(), 7, SMALL),
      first,
      'one seed must give the same result on every run',
    );
    assert.notDeepEqual(
      runComparison(createFakeFlock(), 8, SMALL),
      { ...first, seed: 8 },
      'another seed must draw another history',
    );
  });

  for (const fault of FAULTS) {
    it(`reports a stand-in with the fault "${fault}"`, () => {
      const result = runComparison(createFakeFlock(fault), 1, SMALL);
      assert.ok(result.disagreementCount > 0, `the fault "${fault}" must be counted`);
      assert.ok(
        result.disagreements.length > 0 && result.disagreements.length <= 20,
        'between 1 and 20 disagreements must be kept in full',
      );
      assert.ok(
        result.disagreementCount >= result.disagreements.length,
        'the count must cover every disagreement kept',
      );
    });
  }

  it('reports an incremental export that selects the wrong keys as such', () => {
    const result = runComparison(createFakeFlock('exports-equal'), 1, SMALL);
    assert.ok(
      result.disagreements.some((detail) => detail.kind === 'export'),
      'an export that selects an equal pair must be reported as an export disagreement',
    );
  });
});

describe('the summary and the exit status', () => {
  const examples = EXAMPLES.map((example) => playExample(createFakeFlock(), example));

  it('are clean for a stand-in that follows the rules', () => {
    const comparison = [1, 2].map((seed) => runComparison(createFakeFlock(), seed, SMALL));
    const summary = summarize(examples, comparison);
    assert.equal(summary.examples, EXAMPLES.length, 'the summary must count every example');
    assert.equal(summary.exampleStepsDisagreeing, 0, 'no example step must disagree');
    assert.deepEqual(summary.seeds, [1, 2], 'the summary must list the seeds in order');
    assert.equal(
      summary.statesCompared,
      comparison[0].statesCompared + comparison[1].statesCompared,
      'the summary must add up the states compared under each seed',
    );
    assert.equal(summary.comparisonDisagreements, 0, 'no compared state must disagree');
    assert.equal(exitStatus(summary), 0, 'a clean summary must give exit status 0');
  });

  it('give status 1 for a disagreement in the comparison or in an example', () => {
    const faulty = [runComparison(createFakeFlock('forgets-losers'), 1, SMALL)];
    assert.equal(
      exitStatus(summarize(examples, faulty)),
      1,
      'a disagreement in the comparison must give exit status 1',
    );
    const wrong = EXAMPLES.map((example) =>
      playExample(createFakeFlock('counts-overwritten'), example),
    );
    assert.equal(
      exitStatus(summarize(wrong, [])),
      1,
      'a disagreement in an example must give exit status 1',
    );
  });
});

describe('the committed results', () => {
  const results = JSON.parse(
    fs.readFileSync(path.join(PROBES, 'results-version-summaries.json'), 'utf8'),
  );

  it('come from the pinned package', () => {
    assert.equal(results.probe, 'version-summaries', "the file must be this probe's output");
    assert.equal(results.package.name, '@loro-dev/flock-wasm', 'the results must name the package');
    assert.equal(results.package.version, '0.5.0', 'the results must come from the pinned release');
  });

  it('have a summary that follows from the recorded steps, with no disagreement', () => {
    assert.deepEqual(
      results.summary,
      summarize(results.examples, results.comparison),
      'the recorded summary must follow from the recorded steps',
    );
    assert.equal(exitStatus(results.summary), 0, 'the committed run must record no disagreement');
    assert.deepEqual(
      results.summary.seeds,
      [1, 2, 3, 4, 5],
      'the committed run must use seeds 1 to 5',
    );
    assert.ok(
      results.summary.statesWithDifferingSummaries > results.summary.statesCompared / 2,
      'the summaries must differ in more than half of the states, as the evidence index says',
    );
  });

  it('record the examples of the probe source, with the vectors it documents', () => {
    assert.deepEqual(
      results.examples.map((example) => example.id),
      EXAMPLES.map((example) => example.id),
      'the results must record the examples of the probe source, in order',
    );
    results.examples.forEach((recorded, index) => {
      const source = EXAMPLES[index].steps;
      assert.equal(
        recorded.steps.length,
        source.length,
        `${recorded.id}: every step of the example must be recorded`,
      );
      recorded.steps.forEach((step, position) => {
        const documented = {
          version: expand(source[position].version),
          inclusive: expand(source[position].inclusive),
          ...(source[position].winner === undefined ? {} : { winner: source[position].winner }),
        };
        const at = `${recorded.id} step ${position + 1}`;
        assert.deepEqual(
          step.documented,
          documented,
          `${at}: the recorded documented vectors must be those of the probe source`,
        );
        for (const side of /** @type {const} */ (['version', 'inclusive'])) {
          assert.ok(
            sameVector(step.reported[side], documented[side]),
            `${at}: the package's ${side} vector must equal the documented one`,
          );
          assert.ok(
            sameVector(step.computed[side], documented[side]),
            `${at}: the rule module's ${side} vector must equal the documented one`,
          );
        }
        if (documented.winner !== undefined) {
          const tombstone = !('value' in documented.winner);
          assert.deepEqual(
            step.reported.winner,
            { ...documented.winner, entryHasData: !tombstone, getReturnsUndefined: tombstone },
            `${at}: the package must hold the documented winner, read through getEntry() and get()`,
          );
        }
        assert.equal(step.agrees, true, `${at}: the step must be recorded as agreeing`);
      });
    });
  });
});

describe('the entry point', () => {
  it('exits with status 2 when the package is not installed', () => {
    const empty = fs.mkdtempSync(path.join(os.tmpdir(), 'flock-version-probe-'));
    try {
      const run = spawnSync(process.execPath, [path.join(PROBES, 'version-summaries.mjs')], {
        cwd: empty,
        encoding: 'utf8',
      });
      assert.equal(run.status, 2, 'a run that cannot load the package must exit with status 2');
      assert.equal(run.stdout, '', 'a failed run must print no results');
      assert.notEqual(run.stderr, '', 'a failed run must say why on standard error');
    } finally {
      fs.rmSync(empty, { recursive: true, force: true });
    }
  });
});
