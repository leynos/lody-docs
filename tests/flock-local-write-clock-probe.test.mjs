/**
 * @file Behavioural tests of the probe's own code in
 * `docs/flock-protocol/probes/`: how the harness records and compares a write,
 * the seeded replay, the summary, the exit status and the results layout.
 *
 * The package is never loaded. A stand-in replica that follows the rule shows
 * the probe reports agreement, and stand-ins with a fault show it reports a
 * replica that departs from the rule. What the package does is shown only by
 * a probe run, whose output is the committed results file.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  createContext,
  installWallClock,
  restoreWallClock,
  setWall,
  T0,
  TARGET,
} from '../docs/flock-protocol/probes/local-write-clock/harness.mjs';
import { addTimeCases } from '../docs/flock-protocol/probes/local-write-clock/cases-time.mjs';
import { runReplay } from '../docs/flock-protocol/probes/local-write-clock/replay.mjs';
import {
  exitStatus,
  render,
  summarize,
} from '../docs/flock-protocol/probes/local-write-clock/report.mjs';
import { COUNTER_MAX } from '../docs/flock-protocol/probes/local-write-clock/rule.mjs';
import { createFakeFlock, FOREIGN_PEER } from './flock-local-write-clock-fake.mjs';

const ENTRY = fileURLToPath(
  new URL('../docs/flock-protocol/probes/local-write-clock.mjs', import.meta.url),
);
const CLEAN_REPLAY = { disagreements: [] };

/**
 * Run `body` with the probe's wall clock in place of `Date.now()`, and put
 * the real one back whatever happens.
 *
 * @template Result
 * @param {() => Result} body
 * @returns {Result}
 */
function underWallClock(body) {
  installWallClock();
  setWall(T0);
  try {
    return body();
  } finally {
    restoreWallClock();
  }
}

/**
 * Record the steps a case body makes against a stand-in replica.
 *
 * @param {Parameters<typeof createFakeFlock>[0]} fault
 * @param {(context: ReturnType<typeof createContext>) => void} body
 * @returns {any[]}
 */
function record(fault, body) {
  /** @type {any[]} */
  const steps = [];
  underWallClock(() => body(createContext(createFakeFlock(fault), steps)));
  return steps;
}

describe('recording one write', () => {
  it('records a write that follows the rule as agreeing', () => {
    const steps = record('none', (c) => {
      const flock = c.base();
      c.put(flock, TARGET, 'lower', T0 - 5);
      c.put(flock, TARGET, 'untimed', undefined, T0 + 5);
    });
    assert.deepEqual(
      steps.map((step) => [step.outcome, step.predicted, step.agrees, step.wallReads]),
      [
        ['written', `${T0},0,peer-a`, true, 0],
        ['written', `${T0},1,peer-a`, true, 0],
        ['written', `${T0 + 5},0,peer-a`, true, 1],
      ],
    );
    assert.equal(steps[1].before.clock, `${T0},0,peer-a`);
    assert.equal(steps[1].after.clock, `${T0},1,peer-a`);
    assert.equal(steps[2].now, 'omitted');
  });

  it('records a no-op and a refusal as agreeing when the rule predicts them', () => {
    const steps = record('none', (c) => {
      const flock = c.replica('peer-a');
      c.delete(flock, TARGET, T0);
      flock.importJson({ entries: { '["other"]': { c: `${T0},${COUNTER_MAX},peer-r`, d: 1 } } });
      c.put(flock, TARGET, 'refused', T0);
    });
    assert.deepEqual(
      steps.map((step) => [step.outcome, step.predicted, step.agrees]),
      [
        ['no-op', 'no-op', true],
        ['rejected', 'rejected', true],
      ],
    );
    assert.equal('threw' in steps[0], false);
    assert.match(steps[1].threw, /counter/);
  });

  it('records a clock that departs from the rule as disagreeing', () => {
    const steps = record('skips-a-counter', (c) => {
      c.put(c.replica('peer-a'), TARGET, 'new', T0);
    });
    assert.equal(steps[0].outcome, 'written');
    assert.equal(steps[0].predicted, `${T0},0,peer-a`);
    assert.equal(steps[0].after.clock, `${T0},1,peer-a`);
    assert.equal(steps[0].agrees, false);
  });

  it('records a write that stores the predicted clock and then throws as disagreeing', () => {
    const steps = record('throws-after-storing', (c) => {
      c.put(c.replica('peer-a'), TARGET, 'new', T0);
    });
    assert.equal(steps[0].after.clock, steps[0].predicted);
    assert.equal(steps[0].outcome, 'written, but the call threw');
    assert.match(steps[0].threw, /then threw/);
    assert.equal(steps[0].agrees, false);
  });

  it('compares generated peer ids before hiding them in the record', () => {
    const generated = 'a'.repeat(64);
    const honest = record('none', (c) => {
      c.put(c.replica(generated), TARGET, 'new', T0);
    });
    assert.equal(honest[0].agrees, true);
    assert.equal(honest[0].predicted, `${T0},0,<random 64-hex peer id>`);
    const steps = record('writes-another-peer', (c) => {
      c.put(c.replica(generated), TARGET, 'new', T0);
    });
    // Both ids are recorded alike, yet the write disagrees with the rule.
    assert.notEqual(FOREIGN_PEER, generated);
    assert.equal(steps[0].after.clock, steps[0].predicted);
    assert.equal(steps[0].outcome, 'written');
    assert.equal(steps[0].agrees, false);
  });

  it('records a refused delete that changed the entry as disagreeing', () => {
    const atLimit = { '["target"]': { c: `${T0},${COUNTER_MAX},peer-r`, d: 'old' } };
    const honest = record('none', (c) => {
      const flock = c.replica('peer-a');
      flock.importJson({ entries: atLimit });
      c.delete(flock, TARGET, T0);
    });
    assert.deepEqual([honest[0].outcome, honest[0].agrees], ['rejected', true]);
    const steps = record('spoils-a-refused-delete', (c) => {
      const flock = c.replica('peer-a');
      flock.importJson({ entries: atLimit });
      c.delete(flock, TARGET, T0);
    });
    // The clock is as it was, but the value is gone.
    assert.equal(steps[0].after.clock, steps[0].before.clock);
    assert.equal(steps[0].after.state, 'tombstone');
    assert.equal(steps[0].predicted, 'rejected');
    assert.equal(steps[0].outcome, 'written, but the call threw');
    assert.equal(steps[0].agrees, false);
  });

  it('puts the real Date.now() back afterwards', () => {
    const real = Date.now;
    record('none', (c) => c.base());
    assert.equal(Date.now, real);
  });
});

describe('runReplay', () => {
  const replay = (/** @type {Parameters<typeof createFakeFlock>[0]} */ fault, seed = 7) =>
    underWallClock(() => runReplay(createFakeFlock(fault), seed, 600));

  it('gives the same result for the same seed, with no disagreement', () => {
    const first = replay('none');
    assert.deepEqual(replay('none'), first);
    assert.deepEqual(first.disagreements, []);
    assert.equal(first.seed, 7);
    assert.equal(first.operations, 600);
  });

  it('performs every kind of operation and accounts for each one', () => {
    const { counts, operations } = replay('none');
    for (const [name, count] of Object.entries(counts)) {
      assert.ok(count > 0, `${name} must occur`);
    }
    assert.equal(
      Object.values(counts).reduce((sum, count) => sum + count, 0),
      operations,
    );
  });

  it('gives a different history for a different seed', () => {
    assert.notDeepEqual(replay('none', 8).counts, replay('none', 7).counts);
  });

  it('reports a replica that departs from the rule, keeping the first five', () => {
    const { disagreements } = replay('skips-a-counter');
    assert.equal(disagreements.length, 5);
    const [first] = disagreements;
    assert.equal(typeof first.operation, 'number');
    assert.notEqual(first.found[0].actual.c, first.found[0].model.c);
  });
});

describe('summarize and exitStatus', () => {
  const results = (/** @type {Parameters<typeof createFakeFlock>[0]} */ fault) => [
    {
      id: 'CASE',
      title: 'two timed writes and one untimed write',
      steps: record(fault, (c) => {
        const flock = c.base();
        c.put(flock, TARGET, 'lower', T0 - 5);
        c.put(flock, TARGET, 'untimed', undefined, T0 + 5);
        c.look(flock, TARGET, 'not a write');
      }),
    },
  ];

  it('counts the cases, the writes and their wall clock reads', () => {
    const summary = summarize(results('none'), CLEAN_REPLAY);
    assert.deepEqual(summary, {
      cases: 1,
      localWrites: 3,
      writesDisagreeingWithRule: 0,
      writesWithExplicitTimestamp: 2,
      wallClockReadsByWritesWithExplicitTimestamp: 0,
      writesWithNoTimestamp: 1,
      wallClockReadsByWritesWithNoTimestamp: 1,
      replayDisagreements: 0,
      otherExpectations: 0,
      otherExpectationsNotHeld: 0,
    });
    assert.equal(exitStatus(summary), 0);
  });

  it('gives exit status 1 when a recorded write disagrees with the rule', () => {
    const summary = summarize(results('skips-a-counter'), CLEAN_REPLAY);
    assert.equal(summary.writesDisagreeingWithRule, 3);
    assert.equal(exitStatus(summary), 1);
  });

  it('gives exit status 1 when a write stores an entry and then throws', () => {
    const summary = summarize(results('throws-after-storing'), CLEAN_REPLAY);
    assert.equal(summary.writesDisagreeingWithRule, 3);
    assert.equal(exitStatus(summary), 1);
  });

  it('gives exit status 1 when only the replay disagrees', () => {
    const replay = { disagreements: [{ operation: 3, found: [] }] };
    const summary = summarize(results('none'), replay);
    assert.equal(summary.writesDisagreeingWithRule, 0);
    assert.equal(summary.replayDisagreements, 1);
    assert.equal(exitStatus(summary), 1);
  });
});

describe('the case for timestamps that are not finite', () => {
  /** @type {{ id: string, title: string, run: (context: any) => void }[]} */
  const cases = [];
  addTimeCases((/** @type {string} */ id, /** @type {string} */ title, /** @type {any} */ run) =>
    cases.push({ id, title, run }),
  );
  const notFinite = cases.filter((entry) => entry.id === 'T-NOT-FINITE');
  const run = (/** @type {Parameters<typeof createFakeFlock>[0]} */ fault) =>
    notFinite.map(({ id, title, run: body }) => ({ id, title, steps: record(fault, body) }));

  it('holds for a replica that refuses them with a TypeError and changes nothing', () => {
    const results = run('none');
    assert.equal(results[0].steps.length, 6);
    assert.ok(results[0].steps.every((step) => step.holds && step.wholeExportUnchanged));
    const summary = summarize(results, CLEAN_REPLAY);
    assert.equal(summary.otherExpectations, 6);
    assert.equal(summary.otherExpectationsNotHeld, 0);
    assert.equal(exitStatus(summary), 0);
  });

  it('gives exit status 1 for a replica that accepts them', () => {
    const results = run('accepts-any-timestamp');
    const summary = summarize(results, CLEAN_REPLAY);
    assert.equal(summary.writesDisagreeingWithRule, 0);
    assert.ok(summary.otherExpectationsNotHeld > 0);
    assert.equal(exitStatus(summary), 1);
    assert.ok(results[0].steps.some((step) => step.threw === null && !step.wholeExportUnchanged));
  });

  it('gives exit status 1 for a replica that refuses them with another error', () => {
    const results = run('wrong-timestamp-error');
    assert.ok(results[0].steps.every((step) => step.wholeExportUnchanged && !step.holds));
    assert.match(results[0].steps[0].threw, /^RangeError/);
    const summary = summarize(results, CLEAN_REPLAY);
    assert.equal(summary.otherExpectationsNotHeld, 6);
    assert.equal(exitStatus(summary), 1);
  });
});

describe('render', () => {
  it('writes JSON that reads back as the document, one step to a line', () => {
    const document = {
      probe: 'local-write-clock',
      summary: { cases: 2 },
      cases: [
        { id: 'A', title: 'first', steps: [{ event: 'one' }, { event: 'two' }] },
        { id: 'B', title: 'empty', steps: [] },
      ],
    };
    const text = render(document);
    assert.deepEqual(JSON.parse(text), document);
    assert.ok(text.endsWith('}\n'));
    assert.ok(text.includes('\n        {"event":"one"},\n        {"event":"two"}\n'));
  });
});

describe('the probe entry point', () => {
  it('exits with status 2 and prints no results when the run fails', () => {
    // A scratch project holding a package of the wrong version, which the
    // probe refuses before it calls anything.
    const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'flock-clock-probe-'));
    try {
      const root = path.join(scratch, 'node_modules', '@loro-dev', 'flock-wasm');
      fs.mkdirSync(path.join(root, 'nodejs'), { recursive: true });
      const manifest = { name: '@loro-dev/flock-wasm', version: '0.0.0', main: 'nodejs/index.js' };
      fs.writeFileSync(path.join(root, 'package.json'), JSON.stringify(manifest));
      fs.writeFileSync(path.join(root, 'nodejs', 'index.js'), 'module.exports = {};\n');
      const child = spawnSync(process.execPath, [ENTRY], { cwd: scratch, encoding: 'utf8' });
      assert.equal(child.status, 2);
      assert.equal(child.stdout, '');
      assert.match(child.stderr, /expected @loro-dev\/flock-wasm@0\.5\.0, found .*@0\.0\.0/);
    } finally {
      fs.rmSync(scratch, { recursive: true });
    }
  });
});
