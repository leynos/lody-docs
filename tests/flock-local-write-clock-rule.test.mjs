/**
 * @file Unit tests for `docs/flock-protocol/probes/local-write-clock/rule.mjs`, the
 * statement of the local write clock rule that the probe checks the package
 * against. The rule module never loads `@loro-dev/flock-wasm`, so these tests
 * need no package. The clock examples are the worked cases of the data model.
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  applyToModel,
  COUNTER_MAX,
  canonical,
  highestClock,
  losesTo,
  parseClock,
  predictWrite,
} from '../docs/flock-protocol/probes/local-write-clock/rule.mjs';
import { entriesOf, F, T } from './flock-local-write-clock-helpers.mjs';

const TARGET = ['target'];
const OTHER = ['other'];
const base = () => entriesOf([[TARGET, `${T},0,peer-a`, 'old']]);
const put = (/** @type {number | undefined} */ now, key = TARGET) => ({
  op: 'put',
  key,
  value: 'new',
  now,
});

describe('parseClock and highestClock', () => {
  it('splits clock text into time, counter and peer', () => {
    assert.deepEqual(parseClock(`${T},7,peer-a`), { time: BigInt(T), counter: 7n, peer: 'peer-a' });
  });

  it('keeps commas that belong to the peer id', () => {
    assert.equal(parseClock('5,0,a,b').peer, 'a,b');
  });

  it('reads times and counters beyond the safe integer range exactly', () => {
    const clock = parseClock(`9223372036854775807,${COUNTER_MAX},p`);
    assert.equal(clock.time, 2n ** 63n - 1n);
    assert.equal(clock.counter, COUNTER_MAX);
  });

  it('starts an empty replica at time 0, counter 0', () => {
    assert.deepEqual(highestClock({}), { time: 0n, counter: 0n });
  });

  it('orders by time before counter, across keys, peers and tombstones', () => {
    const entries = entriesOf([
      [TARGET, `${T},9,peer-a`, 'old'],
      [OTHER, `${T + 1},0,peer-r`],
      [['third'], `${T - 1},50,zz`, 1],
    ]);
    const highest = highestClock(entries);
    assert.equal(highest.time, BigInt(T + 1));
    assert.equal(highest.counter, 0n);
  });
});

describe('canonical', () => {
  it('ignores the order of object keys and keeps the order of arrays', () => {
    assert.equal(
      canonical({ b: 1, a: [2, { d: 3, c: 4 }] }),
      canonical({ a: [2, { c: 4, d: 3 }], b: 1 }),
    );
    assert.notEqual(canonical([1, 2]), canonical([2, 1]));
  });

  it('tells null, a number and its text apart', () => {
    assert.equal(new Set([canonical(null), canonical(1), canonical('1')]).size, 3);
  });
});

describe('predictWrite: the offered time and the highest clock', () => {
  const cases = [
    ['no timestamp, wall clock ahead', undefined, T + 5, `${T + 5},0,peer-a`],
    ['no timestamp, wall clock equal', undefined, T, `${T},1,peer-a`],
    ['no timestamp, wall clock behind', undefined, T - 5, `${T},1,peer-a`],
    ['explicit timestamp lower', T - 5, T + 99, `${T},1,peer-a`],
    ['explicit timestamp equal', T, T + 99, `${T},1,peer-a`],
    ['explicit timestamp higher', T + 5, T - 99, `${T + 5},0,peer-a`],
  ];
  for (const [title, now, wall, expected] of cases) {
    it(`${title}`, () => {
      const write = put(/** @type {number | undefined} */ (now));
      assert.equal(predictWrite(base(), write, wall, 'peer-a'), expected);
    });
  }

  it('gives a delete of the value the clock a put would receive', () => {
    const remove = { op: 'delete', key: TARGET, now: T - 5 };
    assert.equal(predictWrite(base(), remove, T, 'peer-a'), `${T},1,peer-a`);
  });

  it('uses the highest clock of the replica, not the superseded entry', () => {
    const entries = entriesOf([
      [TARGET, `${T},0,peer-a`, 'old'],
      [OTHER, `${T + 100},0,peer-a`, 'other'],
    ]);
    assert.equal(predictWrite(entries, put(T + 50), T, 'peer-a'), `${T + 100},1,peer-a`);
    assert.equal(predictWrite(entries, put(T + 50, ['fresh']), T, 'peer-a'), `${T + 100},1,peer-a`);
  });

  it('counts a tombstone and an entry from another peer towards the highest clock', () => {
    const tombstone = entriesOf([[OTHER, `${T},4,peer-a`]]);
    assert.equal(predictWrite(tombstone, put(T), T, 'peer-a'), `${T},5,peer-a`);
    const imported = entriesOf([[OTHER, `${F},2,peer-r`, 'far']]);
    assert.equal(predictWrite(imported, put(undefined), T, 'peer-a'), `${F},3,peer-a`);
    assert.equal(predictWrite(imported, put(F + 1), T, 'peer-a'), `${F + 1},0,peer-a`);
  });

  it('continues the counter under a different peer id', () => {
    assert.equal(predictWrite(base(), put(T), T, 'peer-b'), `${T},1,peer-b`);
  });

  it('starts an empty replica at counter 0, or at counter 1 for time 0', () => {
    assert.equal(predictWrite({}, put(T), 0, 'peer-a'), `${T},0,peer-a`);
    assert.equal(predictWrite({}, put(0), T, 'peer-a'), '0,1,peer-a');
    assert.equal(predictWrite({}, put(-5), T, 'peer-a'), '0,1,peer-a');
  });

  it('drops the fraction of the offered time and caps it at 2^63 − 1', () => {
    assert.equal(predictWrite(base(), put(T + 5.9), T, 'peer-a'), `${T + 5},0,peer-a`);
    assert.equal(predictWrite(base(), put(T + 0.9), T, 'peer-a'), `${T},1,peer-a`);
    assert.equal(predictWrite(base(), put(1e30), T, 'peer-a'), '9223372036854775807,0,peer-a');
  });
});

describe('predictWrite: writes that store nothing', () => {
  it('treats a delete of a missing key or of a tombstone as a no-op', () => {
    const entries = entriesOf([[OTHER, `${T},0,peer-a`]]);
    assert.equal(predictWrite(entries, { op: 'delete', key: TARGET }, T + 5, 'peer-a'), 'no-op');
    assert.equal(predictWrite(entries, { op: 'delete', key: OTHER }, T + 5, 'peer-a'), 'no-op');
  });

  it('treats a put of a structurally equal value as a no-op', () => {
    const entries = entriesOf([[TARGET, `${T},0,peer-r`, { a: 1, b: [2] }]]);
    const same = { op: 'put', key: TARGET, value: { b: [2], a: 1 } };
    assert.equal(predictWrite(entries, same, T + 5, 'peer-a'), 'no-op');
    const different = { op: 'put', key: TARGET, value: { b: [3], a: 1 } };
    assert.equal(predictWrite(entries, different, T + 5, 'peer-a'), `${T + 5},0,peer-a`);
  });

  it('stores a put over a tombstone, whatever the value', () => {
    const entries = entriesOf([[TARGET, `${T},0,peer-a`]]);
    const write = { op: 'put', key: TARGET, value: null };
    assert.equal(predictWrite(entries, write, T, 'peer-a'), `${T},1,peer-a`);
  });

  it('rejects a timestamp that is not a finite number', () => {
    for (const now of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      assert.equal(predictWrite(base(), put(now), T, 'peer-a'), 'rejected');
      assert.equal(predictWrite({}, { op: 'delete', key: TARGET, now }, T, 'peer-a'), 'rejected');
    }
  });

  it('rejects a write at the counter limit, even one that would change nothing', () => {
    const entries = entriesOf([[TARGET, `${T},${COUNTER_MAX},peer-a`, 'old']]);
    assert.equal(predictWrite(entries, put(T), T, 'peer-a'), 'rejected');
    assert.equal(predictWrite(entries, put(T - 5), T, 'peer-a'), 'rejected');
    assert.equal(predictWrite(entries, { op: 'delete', key: OTHER }, T, 'peer-a'), 'rejected');
    assert.equal(predictWrite(entries, put(T + 1), T, 'peer-a'), `${T + 1},0,peer-a`);
  });
});

describe('losesTo', () => {
  const record = (/** @type {string} */ c) => ({ c });

  it('compares time, then counter, then peer id', () => {
    assert.ok(losesTo(record('5,9,z'), record('6,0,a')));
    assert.ok(losesTo(record('5,0,z'), record('5,1,a')));
    assert.ok(losesTo(record('5,1,a'), record('5,1,b')));
    assert.ok(!losesTo(record('5,1,b'), record('5,1,a')));
    assert.ok(!losesTo(record('5,1,a'), record('5,1,a')));
  });

  it('compares counters beyond the safe integer range exactly', () => {
    assert.ok(losesTo(record('5,9007199254740992,a'), record('5,9007199254740993,a')));
  });
});

describe('applyToModel', () => {
  it('stores a value with its clock and a tombstone without a value', () => {
    const model = {};
    assert.equal(applyToModel(model, put(T), T, 'peer-a'), `${T},0,peer-a`);
    assert.deepEqual(model, { '["target"]': { c: `${T},0,peer-a`, d: 'new' } });
    assert.equal(applyToModel(model, { op: 'delete', key: TARGET }, T, 'peer-a'), `${T},1,peer-a`);
    assert.deepEqual(model, { '["target"]': { c: `${T},1,peer-a` } });
  });

  it('leaves the model alone for a no-op and for a rejected write', () => {
    const model = entriesOf([[TARGET, `${T},${COUNTER_MAX},peer-a`, 'new']]);
    const before = structuredClone(model);
    assert.equal(applyToModel(model, put(T), T, 'peer-a'), 'rejected');
    assert.equal(applyToModel(model, put(T + 1), T, 'peer-a'), 'no-op');
    assert.deepEqual(model, before);
  });
});
