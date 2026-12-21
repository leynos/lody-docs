/**
 * @file Check generated inputs against metadata contract invariants.
 *
 * Run these offline units with node --test. The cases use compare and
 * winners from metadata-store-merge.mjs, encode from common.mjs and
 * statusOf from replay.mjs. They check clock order, tuple round trips,
 * value presence and coverage at every transition. No API is exported.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { compare, winners, permutations } from './metadata-store-merge.mjs';
import { statusOf } from '../docs/flock-protocol/probes/metadata-store/replay.mjs';
import { encode } from '../docs/flock-protocol/probes/metadata-store/common.mjs';

function generator(seed) {
  let state = seed;
  return (limit) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor((state * limit) / 4294967296);
  };
}
const times = [0n, 1n, 2n ** 53n - 1n, 2n ** 53n, 2n ** 53n + 1n, 2n ** 63n - 1n];
const peers = ['', 'a', 'a,b', 'a,c', 'a:b', 'π', '🚂', '\ue000', 'é'.repeat(64), 'x'.repeat(127)];
test('comparison preserves integer precision and peer bytes at every tie level', () => {
  const clocks = times.flatMap((t) =>
    [0, 1, 65535].flatMap((c) => peers.map((p) => ({ c: `${t},${c},${p}`, t, counter: c, p }))),
  );
  for (const a of clocks)
    for (const b of clocks) {
      const first =
        [
          Number(a.t - b.t),
          a.counter - b.counter,
          Buffer.compare(Buffer.from(a.p), Buffer.from(b.p)),
        ].find((n) => n !== 0) ?? 0;
      assert.equal(
        compare(a, b),
        Math.sign(first),
        'Order must agree with exact integer differences then UTF-8 bytes',
      );
      assert.equal(compare(a, b) + compare(b, a), 0, 'Reversing arguments must reverse order');
    }
});

test('generated field keys retain presence and commute across branch replay', () => {
  const pick = generator(26);
  for (let i = 0; i < 100; i++) {
    const tuple = ['m', peers[pick(peers.length)], peers[pick(peers.length)]];
    const key = JSON.stringify(tuple);
    assert.deepEqual(JSON.parse(key), tuple, 'Tuple parts must survive punctuation and Unicode');
    const updates = Array.from({ length: 2 + pick(3) }, (_, peer) => {
      const clock = `${times[pick(times.length)]},${pick(3)},p${peer}`;
      const entry = pick(2) ? { c: clock, d: null } : { c: clock };
      return { entries: { [key]: entry } };
    });
    const expected = winners(updates);
    for (const order of permutations(updates)) {
      assert.deepEqual(
        winners([...order, ...order]),
        expected,
        'Order and duplicates must preserve the greatest entry',
      );
    }
    const value = expected[key];
    const patch = JSON.parse(JSON.stringify({ [key]: value.d }, encode));
    assert.deepEqual(
      patch[key],
      Object.hasOwn(value, 'd') ? null : { $undefined: true },
      'A missing data member must not serialize as null',
    );
  }
});

test('every generated progress prefix requires recoverable coverage', () => {
  const pick = generator(938);
  const p = { durable: 0, applied: 0, projected: 0, end: 0, cursor: 0 };
  const transitions = [
    () => {
      p.end++;
    },
    () => {
      p.durable = p.end;
    },
    () => {
      p.applied = p.durable;
    },
    () => {
      p.projected = p.applied;
    },
    () => {
      p.cursor = p.durable;
    },
    () => {
      p.applied = p.projected = 0;
    },
    () => {
      p.durable = 0;
    },
  ];
  const conditions = ['online', 'offline', 'expired', 'protected'];
  for (let i = 0; i < 4096; i++) {
    transitions[pick(transitions.length)]();
    const condition = conditions[pick(conditions.length)];
    const complete =
      condition === 'online' &&
      p.cursor <= p.durable &&
      [p.durable, p.applied, p.projected].every((v) => v === p.end);
    assert.equal(
      statusOf(p, condition) === 'complete',
      complete,
      `Require a current recoverable view after transition ${i}`,
    );
  }
});
