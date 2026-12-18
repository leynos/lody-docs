/**
 * @file Property tests for `docs/flock-protocol/probes/local-write-clock/rule.mjs`.
 *
 * Each property is checked over several thousand replicas and writes drawn
 * from a seeded generator, so a failure names the sample that reproduces it.
 * The properties are the ones the data model states of the rule: a stored
 * write outranks everything the replica holds, its clock depends only on the
 * offered time and the highest clock, and a write that stores nothing changes
 * nothing.
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  applyToModel,
  highestClock,
  losesTo,
  parseClock,
  predictWrite,
} from '../docs/flock-protocol/probes/local-write-clock/rule.mjs';
import { createRandom, randomEntries, randomWrite } from './flock-local-write-clock-helpers.mjs';

const SAMPLES = 4000;
const TIME_MAX = 2n ** 63n - 1n;

/** The time a write offers, worked out separately from the rule module. */
function offered(/** @type {{ now?: number }} */ write, /** @type {number} */ wall) {
  const time = BigInt(Math.trunc(write.now ?? wall));
  return time > TIME_MAX ? TIME_MAX : time;
}

/** Whether a prediction is clock text rather than a refusal or a no-op. */
const stores = (/** @type {string} */ predicted) =>
  predicted !== 'no-op' && predicted !== 'rejected';

/**
 * Run `check` on every sample of a seeded series.
 *
 * @param {number} seed
 * @param {{ allowCounterLimit?: boolean }} options
 * @param {(sample: { entries: Record<string, { c: string, d?: unknown }>, write: { op: string, key: string[], value?: number, now?: number }, wall: number, label: string }) => void} check
 */
function forEachSample(seed, options, check) {
  const random = createRandom(seed);
  for (let index = 0; index < SAMPLES; index += 1) {
    const entries = randomEntries(random, options);
    const { write, wall } = randomWrite(random);
    check({ entries, write, wall, label: `seed ${seed}, sample ${index}` });
  }
}

describe('properties of predictWrite', () => {
  it('gives a stored write a clock above every clock the replica holds', () => {
    let stored = 0;
    forEachSample(101, {}, ({ entries, write, wall, label }) => {
      const predicted = predictWrite(entries, write, wall, 'peer-a');
      if (!stores(predicted)) {
        return;
      }
      stored += 1;
      for (const record of Object.values(entries)) {
        assert.ok(losesTo(record, { c: predicted }) || record.c === predicted, label);
        const held = parseClock(record.c);
        const next = parseClock(predicted);
        assert.ok(
          next.time > held.time || (next.time === held.time && next.counter > held.counter),
          label,
        );
      }
    });
    assert.ok(stored > SAMPLES / 2, 'most samples must store an entry');
  });

  it('takes the greater of the offered time and the highest time', () => {
    forEachSample(102, {}, ({ entries, write, wall, label }) => {
      const predicted = predictWrite(entries, write, wall, 'peer-a');
      if (!stores(predicted)) {
        return;
      }
      const highest = highestClock(entries);
      const time = offered(write, wall);
      const clock = parseClock(predicted);
      assert.equal(clock.peer, 'peer-a', label);
      assert.equal(clock.time, time > highest.time ? time : highest.time, label);
      assert.equal(clock.counter, time > highest.time ? 0n : highest.counter + 1n, label);
    });
  });

  it('depends on the stored entries only through the highest clock', () => {
    forEachSample(103, { allowCounterLimit: true }, ({ entries, write, wall, label }) => {
      const highest = highestClock(entries);
      const summary = { '["elsewhere"]': { c: `${highest.time},${highest.counter},some-peer` } };
      const fresh = { op: 'put', key: ['never-held'], value: 1, now: write.now };
      assert.equal(
        predictWrite(entries, fresh, wall, 'peer-a'),
        predictWrite(summary, fresh, wall, 'peer-a'),
        label,
      );
    });
  });

  it('ignores the order in which the entries are listed', () => {
    forEachSample(104, { allowCounterLimit: true }, ({ entries, write, wall, label }) => {
      const reversed = Object.fromEntries(Object.entries(entries).reverse());
      assert.equal(
        predictWrite(entries, write, wall, 'peer-a'),
        predictWrite(reversed, write, wall, 'peer-a'),
        label,
      );
    });
  });

  it('gives every peer id the same time and counter', () => {
    forEachSample(105, { allowCounterLimit: true }, ({ entries, write, wall, label }) => {
      const first = predictWrite(entries, write, wall, 'peer-a');
      const second = predictWrite(entries, write, wall, 'another,peer');
      if (!stores(first)) {
        assert.equal(second, first, label);
        return;
      }
      const left = parseClock(first);
      const right = parseClock(second);
      assert.deepEqual([right.time, right.counter], [left.time, left.counter], label);
      assert.equal(right.peer, 'another,peer', label);
    });
  });

  it('refuses exactly the writes offered at or below a spent counter', () => {
    let refused = 0;
    forEachSample(106, { allowCounterLimit: true }, ({ entries, write, wall, label }) => {
      const highest = highestClock(entries);
      const spent = highest.counter === 2n ** 63n - 1n && offered(write, wall) <= highest.time;
      const predicted = predictWrite(entries, write, wall, 'peer-a');
      assert.equal(predicted === 'rejected', spent, label);
      refused += spent ? 1 : 0;
    });
    assert.ok(refused > 0, 'some samples must reach the counter limit');
  });
});

describe('properties of a history of writes', () => {
  it('issues strictly rising clocks, and changes nothing on a no-op', () => {
    const random = createRandom(107);
    for (let history = 0; history < 200; history += 1) {
      const model = randomEntries(random);
      let last = highestClock(model);
      for (let step = 0; step < 20; step += 1) {
        const { write, wall } = randomWrite(random);
        const before = structuredClone(model);
        const predicted = applyToModel(model, write, wall, 'peer-a');
        const label = `seed 107, history ${history}, step ${step}`;
        if (!stores(predicted)) {
          assert.deepEqual(model, before, label);
          continue;
        }
        const clock = parseClock(predicted);
        assert.ok(
          clock.time > last.time || (clock.time === last.time && clock.counter > last.counter),
          label,
        );
        assert.deepEqual(highestClock(model), { ...clock }, label);
        assert.equal(model[JSON.stringify(write.key)].c, predicted, label);
        last = clock;
      }
    }
  });
});
