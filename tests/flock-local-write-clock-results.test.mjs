/**
 * @file Behavioural tests of the committed probe results in
 * `docs/flock-protocol/probes/results-local-write-clock.json`.
 *
 * The results are what `@loro-dev/flock-wasm` 0.5.0 was observed to do. These
 * tests do not load the package. They check that the recorded summary follows
 * from the recorded cases, and that every recorded write is consistent with
 * the rule the documents state, so that a hand edit or a stale summary fails.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { parseClock } from '../docs/flock-protocol/probes/local-write-clock/rule.mjs';

const RESULTS = new URL(
  '../docs/flock-protocol/probes/results-local-write-clock.json',
  import.meta.url,
);
const results = JSON.parse(fs.readFileSync(RESULTS, 'utf8'));
const TIME_MAX = 2n ** 63n - 1n;

/** Every recorded local write, with the case it belongs to. */
const writes = results.cases.flatMap((/** @type {{ id: string, steps: object[] }} */ entry) =>
  entry.steps.filter((step) => 'agrees' in step).map((step) => ({ id: entry.id, ...step })),
);

/** The time a recorded write offered: its timestamp, or else the wall clock. */
function offered(/** @type {{ now: number | string, wall: number }} */ step) {
  const time = BigInt(Math.trunc(Number(step.now === 'omitted' ? step.wall : step.now)));
  return time > TIME_MAX ? TIME_MAX : time;
}

describe('the recorded summary', () => {
  it('counts the recorded cases and writes', () => {
    const ids = results.cases.map((/** @type {{ id: string }} */ entry) => entry.id);
    assert.equal(new Set(ids).size, ids.length, 'case ids are unique');
    assert.equal(results.summary.cases, ids.length);
    assert.equal(results.summary.localWrites, writes.length);
    assert.ok(writes.length > 0);
  });

  it('reports no write that disagrees with the rule', () => {
    const disagreeing = writes.filter((/** @type {{ agrees: boolean }} */ step) => !step.agrees);
    assert.deepEqual(disagreeing, []);
    assert.equal(results.summary.writesDisagreeingWithRule, 0);
  });

  it('counts the wall clock reads of timed and untimed writes', () => {
    const reads = (/** @type {{ wallReads: number }[]} */ steps) =>
      steps.reduce((total, step) => total + step.wallReads, 0);
    const timed = writes.filter((/** @type {{ now: unknown }} */ step) => step.now !== 'omitted');
    const untimed = writes.filter((/** @type {{ now: unknown }} */ step) => step.now === 'omitted');
    assert.equal(results.summary.writesWithExplicitTimestamp, timed.length);
    assert.equal(results.summary.wallClockReadsByWritesWithExplicitTimestamp, reads(timed));
    assert.equal(results.summary.writesWithNoTimestamp, untimed.length);
    assert.equal(results.summary.wallClockReadsByWritesWithNoTimestamp, reads(untimed));
    assert.equal(reads(timed), 0, 'a write with a timestamp never read the wall clock');
  });

  it('counts the other recorded expectations, all of which hold', () => {
    const expectations = results.cases.flatMap((/** @type {{ steps: object[] }} */ entry) =>
      entry.steps.filter((step) => 'holds' in step),
    );
    assert.equal(results.summary.otherExpectations, expectations.length);
    assert.ok(expectations.every((/** @type {{ holds: boolean }} */ step) => step.holds));
    assert.equal(results.summary.otherExpectationsNotHeld, 0);
  });

  it('accounts for every replayed operation', () => {
    const { counts, operations, disagreements } = results.replay;
    const total = Object.values(counts).reduce((sum, count) => sum + Number(count), 0);
    assert.equal(total, operations);
    assert.deepEqual(disagreements, []);
    assert.equal(results.summary.replayDisagreements, 0);
  });
});

describe('the recorded refusals of a timestamp that is not finite', () => {
  it('cover put and delete, and leave the whole export unchanged', () => {
    const steps = results.cases.find(
      (/** @type {{ id: string }} */ entry) => entry.id === 'T-NOT-FINITE',
    ).steps;
    const seen = steps.map((/** @type {{ event: string, now: string }} */ step) => [
      step.event,
      step.now,
    ]);
    assert.deepEqual(seen, [
      ['put', 'NaN'],
      ['put', 'Infinity'],
      ['put', '-Infinity'],
      ['delete', 'NaN'],
      ['delete', 'Infinity'],
      ['delete', '-Infinity'],
    ]);
    for (const step of steps) {
      assert.match(step.threw, /^TypeError/);
      assert.equal(step.wholeExportUnchanged, true);
      assert.equal(step.holds, true);
      assert.equal(step.entry.clock, `${results.constants.T0},0,peer-a`);
    }
  });
});

describe('each recorded write', () => {
  it('has an outcome that matches the entry before and after it', () => {
    for (const step of writes) {
      const changed = step.after.clock !== step.before.clock;
      const label = `${step.id}: ${step.op} ${JSON.stringify(step.key)}`;
      assert.equal(changed, step.outcome.startsWith('written'), label);
      // A write is compared by its clock only when it stored an entry and
      // returned normally; no recorded write stored an entry and then threw.
      assert.notEqual(step.outcome, 'written, but the call threw', label);
      const observed = step.outcome === 'written' ? step.after.clock : step.outcome;
      assert.equal(step.agrees, observed === step.predicted, label);
      assert.equal('threw' in step, step.outcome !== 'written' && step.outcome !== 'no-op', label);
    }
  });

  it('stored a clock that the rule allows for the time it offered', () => {
    let stored = 0;
    for (const step of writes.filter(
      (/** @type {{ outcome: string }} */ s) => s.outcome === 'written',
    )) {
      const label = `${step.id}: ${step.op} ${JSON.stringify(step.key)}`;
      const clock = parseClock(step.after.clock);
      const time = offered(step);
      // The stored time is the offered time or a higher one already held.
      assert.ok(clock.time >= time, label);
      // Counter 0 is given only to an offered time above every time held,
      // so a write lifted to a higher time counts on from that time's counter.
      if (clock.counter === 0n) {
        assert.ok(clock.time === time && clock.time > 0n, label);
      }
      if (step.before.clock !== null) {
        const before = parseClock(step.before.clock);
        assert.ok(
          clock.time > before.time ||
            (clock.time === before.time && clock.counter > before.counter),
          label,
        );
      }
      stored += 1;
    }
    assert.ok(stored > 200, 'most recorded writes stored an entry');
  });
});
