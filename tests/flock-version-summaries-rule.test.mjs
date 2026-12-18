/**
 * @file Tests for `docs/flock-protocol/probes/version-summaries/rule.mjs`, the
 * statement of the version summary rules that the probe checks the package
 * against. The rule module never loads `@loro-dev/flock-wasm`, so these tests
 * need no package. The examples are the worked cases of the data model, and
 * the properties are checked over seeded random histories.
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createRandom } from '../docs/flock-protocol/probes/version-summaries/comparison.mjs';
import {
  BASELINE_LIMIT,
  createModel,
  inclusiveVersion,
  observe,
  pairExceeds,
  parseClock,
  sameVector,
  selectedKeys,
  supersedes,
  version,
} from '../docs/flock-protocol/probes/version-summaries/rule.mjs';

const SEEDS = [1, 2, 3, 4, 5, 20_261_218];
const PEERS = ['A', 'B', 'C', 'D'];
const KEYS = ['k1', 'k2', 'k3', 'k4', 'k5'];

/** A clock from three plain values. */
const clock = (physicalTime, logicalCounter, peerId) => ({ physicalTime, logicalCounter, peerId });
/** A vector from `{ peer: [time, counter] }`. */
const vector = (short) =>
  Object.fromEntries(
    Object.entries(short).map(([peer, [physicalTime, logicalCounter]]) => [
      peer,
      { physicalTime, logicalCounter },
    ]),
  );
/** A model that has observed `[key, clock]` records in order. */
function modelOf(records) {
  const model = createModel();
  for (const [key, recordClock] of records) {
    observe(model, key, recordClock);
  }
  return model;
}
/** Assert both summaries of a model, given in the abbreviated form. */
function assertSummaries(model, expectedVersion, expectedInclusive) {
  assert.deepEqual(
    version(model),
    vector(expectedVersion),
    'version() must hold the latest pair of each peer among the current winners',
  );
  assert.deepEqual(
    inclusiveVersion(model),
    vector(expectedInclusive),
    'inclusiveVersion() must hold the latest pair of each peer among all records observed',
  );
}

/** A random history of `[key, clock]` records with small, colliding clocks. */
function randomRecords(random, length) {
  return Array.from({ length }, () => [
    KEYS[random(KEYS.length)],
    clock(random(6), random(3), PEERS[random(PEERS.length)]),
  ]);
}

/** The summaries computed naively from a list of records, as an oracle. */
function naive(records) {
  const winners = new Map();
  const latest = (pairs, recordClock) => {
    const held = pairs[recordClock.peerId];
    if (held === undefined || pairExceeds(recordClock, held)) {
      pairs[recordClock.peerId] = {
        physicalTime: recordClock.physicalTime,
        logicalCounter: recordClock.logicalCounter,
      };
    }
  };
  const inclusive = {};
  for (const [key, recordClock] of records) {
    latest(inclusive, recordClock);
    const held = winners.get(key);
    if (held === undefined || supersedes(recordClock, held)) {
      winners.set(key, recordClock);
    }
  }
  const visible = {};
  for (const winner of winners.values()) {
    latest(visible, winner);
  }
  return { version: visible, inclusive, winners };
}

/**
 * Run `check` on many seeded random histories. `check` receives the records,
 * the random source, and a function that completes a failure message with
 * the seed and the history, so that a failing sample can be reproduced.
 */
function forHistories(check) {
  for (const seed of SEEDS) {
    const random = createRandom(seed);
    for (let sample = 0; sample < 200; sample += 1) {
      const records = randomRecords(random, 1 + random(25));
      const where = (invariant) =>
        `${invariant} (seed ${seed}, sample ${sample}, history ${JSON.stringify(records)})`;
      check(records, random, where);
    }
  }
}

describe('clocks', () => {
  it('parses clock text, keeping commas in the peer id', () => {
    assert.deepEqual(
      parseClock('100,1,A'),
      clock(100, 1, 'A'),
      'clock text must split into time, counter and peer id',
    );
    assert.deepEqual(
      parseClock('7,0,a,b'),
      clock(7, 0, 'a,b'),
      'everything after the second comma must stay in the peer id',
    );
  });

  it('orders pairs by time, then counter', () => {
    const cases = [
      {
        a: clock(101, 0, 'A'),
        b: clock(100, 9, 'B'),
        expected: true,
        invariant: 'a later time must exceed whatever the counters',
      },
      {
        a: clock(100, 2, 'A'),
        b: clock(100, 1, 'B'),
        expected: true,
        invariant: 'at one time the higher counter must exceed',
      },
      {
        a: clock(100, 1, 'A'),
        b: clock(100, 1, 'B'),
        expected: false,
        invariant: 'an equal pair must not exceed, whatever the peers',
      },
    ];
    for (const { a, b, expected, invariant } of cases) {
      assert.equal(pairExceeds(a, b), expected, invariant);
    }
  });

  it('breaks a tie of time and counter by peer id', () => {
    const cases = [
      {
        a: clock(100, 1, 'B'),
        b: clock(100, 1, 'A'),
        expected: true,
        invariant: 'on a tied pair the greater peer id must win',
      },
      {
        a: clock(100, 1, 'A'),
        b: clock(100, 1, 'B'),
        expected: false,
        invariant: 'on a tied pair the lesser peer id must lose',
      },
      {
        a: clock(100, 1, 'A'),
        b: clock(100, 1, 'A'),
        expected: false,
        invariant: 'a clock must not supersede itself',
      },
    ];
    for (const { a, b, expected, invariant } of cases) {
      assert.equal(supersedes(a, b), expected, invariant);
    }
  });
});

describe('the worked examples of the data model', () => {
  const a1 = clock(100, 0, 'A');
  const a2 = clock(100, 1, 'A');
  const b1 = clock(101, 0, 'B');
  const tombstone = clock(102, 0, 'C');

  it('gives an empty replica two empty vectors', () => {
    assertSummaries(createModel(), {}, {});
  });

  it('keeps the summaries equal when a peer overwrites its own record', () => {
    assertSummaries(
      modelOf([
        ['k', a1],
        ['k', a2],
      ]),
      { A: [100, 1] },
      { A: [100, 1] },
    );
  });

  it('drops an overwritten peer from version() and keeps it in inclusiveVersion()', () => {
    assertSummaries(
      modelOf([
        ['k', a2],
        ['k', b1],
      ]),
      { B: [101, 0] },
      { A: [100, 1], B: [101, 0] },
    );
  });

  it('counts a tombstone like a value', () => {
    assertSummaries(
      modelOf([
        ['k', a2],
        ['k', b1],
        ['k', tombstone],
      ]),
      { C: [102, 0] },
      { A: [100, 1], B: [101, 0], C: [102, 0] },
    );
  });

  it('lets a replica that never received a record leave its peer out', () => {
    assertSummaries(
      modelOf([
        ['k', a1],
        ['k', a2],
        ['k', tombstone],
      ]),
      { C: [102, 0] },
      { A: [100, 1], C: [102, 0] },
    );
    assertSummaries(modelOf([['k', tombstone]]), { C: [102, 0] }, { C: [102, 0] });
  });

  it("lowers a peer's pair in version() when its latest winner is overwritten", () => {
    const records = [
      ['k1', clock(100, 0, 'A')],
      ['k2', clock(200, 0, 'A')],
    ];
    assertSummaries(modelOf(records), { A: [200, 0] }, { A: [200, 0] });
    assertSummaries(
      modelOf([...records, ['k2', clock(300, 0, 'B')]]),
      { A: [100, 0], B: [300, 0] },
      { A: [200, 0], B: [300, 0] },
    );
  });

  it('counts an imported record that loses its key in inclusiveVersion() only', () => {
    assertSummaries(
      modelOf([
        ['k', clock(200, 0, 'R')],
        ['k', clock(150, 0, 'P')],
      ]),
      { R: [200, 0] },
      { P: [150, 0], R: [200, 0] },
    );
  });
});

describe('the export selection', () => {
  const model = modelOf([
    ['a1', clock(100, 0, 'A')],
    ['a2', clock(100, 1, 'A')],
    ['a3', clock(100, 2, 'A')],
    ['b1', clock(300, 0, 'B')],
    ['b2', clock(300, 1, 'B')],
  ]);
  const beyondB = [9999, 0];

  /** Assert the keys selected from `model` for each `[baseline, keys, invariant]` case. */
  const assertSelections = (subject, cases) => {
    for (const [from, expected, invariant] of cases) {
      assert.deepEqual(selectedKeys(subject, from), expected, invariant);
    }
  };

  it('selects every winner when there is no baseline or no slot', () => {
    const all = ['a1', 'a2', 'a3', 'b1', 'b2'];
    assertSelections(model, [
      [undefined, all, 'no baseline must select every winner'],
      [{}, all, 'an empty baseline must select every winner'],
      [
        { A: null, B: { physicalTime: 'x' } },
        all,
        'a baseline whose pairs all fail to count must select every winner',
      ],
    ]);
  });

  it('selects a winner only when its pair is strictly later than its slot', () => {
    assertSelections(model, [
      [
        vector({ A: [99, 5], B: beyondB }),
        ['a1', 'a2', 'a3'],
        'an earlier time must select all of A',
      ],
      [
        vector({ A: [100, 0], B: beyondB }),
        ['a2', 'a3'],
        'a pair equal to the slot must be left out',
      ],
      [
        vector({ A: [100, 1], B: beyondB }),
        ['a3'],
        'only a higher counter at the same time must pass',
      ],
      [
        vector({ A: [100, 2], B: beyondB }),
        [],
        "a slot at the peer's latest pair must select none",
      ],
      [
        vector({ A: [9999, 0], B: [300, 0] }),
        ['b2'],
        'each winner must be held to its own peer only',
      ],
    ]);
  });

  it('holds a peer with no slot to (0, 0) once any slot counts', () => {
    const withZero = modelOf([
      ['z', clock(0, 0, 'Z')],
      ['a', clock(5, 0, 'A')],
    ]);
    assertSelections(withZero, [
      [
        vector({ Q: [9999, 0] }),
        ['a'],
        'a clock of (0, 0) must be left out when another peer has a slot',
      ],
      [{}, ['a', 'z'], 'a clock of (0, 0) must be selected when no slot counts'],
      [
        vector({ Q: [9999, 0], Z: [-1, 0] }),
        ['a', 'z'],
        'a clock of (0, 0) must be selected when its own slot is below time 0',
      ],
    ]);
  });

  it('drops a fraction and raises a negative counter to 0', () => {
    assertSelections(model, [
      [
        vector({ A: [100.9, 0], B: beyondB }),
        ['a2', 'a3'],
        'a fractional time must behave as its whole part',
      ],
      [
        vector({ A: [100, 1.5], B: beyondB }),
        ['a3'],
        'a fractional counter must behave as its whole part',
      ],
      [vector({ A: [100, -3], B: beyondB }), ['a2', 'a3'], 'a negative counter must behave as 0'],
    ]);
  });

  it('refuses a counted pair at or beyond the limit', () => {
    const cases = [
      { pair: [BASELINE_LIMIT, 0], invariant: 'a time of 2^53 must be refused' },
      { pair: [100, BASELINE_LIMIT], invariant: 'a counter of 2^53 must be refused' },
      { pair: [-BASELINE_LIMIT, 0], invariant: 'a time of -2^53 must be refused' },
    ];
    for (const { pair, invariant } of cases) {
      assert.throws(() => selectedKeys(model, vector({ A: pair })), RangeError, invariant);
    }
  });
});

describe('properties over seeded random histories', () => {
  /** Assert that both summaries of two models are equal. */
  const assertSameSummaries = (first, second, message) => {
    assert.ok(sameVector(version(first), version(second)), `version(): ${message}`);
    assert.ok(
      sameVector(inclusiveVersion(first), inclusiveVersion(second)),
      `inclusiveVersion(): ${message}`,
    );
  };
  /** Assert that no pair of `lower` is missing from, or later than, `upper`. */
  const assertNotBeyond = (lower, upper, message) => {
    for (const [peer, pair] of Object.entries(lower)) {
      assert.ok(peer in upper, `peer ${peer} missing: ${message}`);
      assert.ok(!pairExceeds(pair, upper[peer]), `peer ${peer} exceeds: ${message}`);
    }
  };

  it('agrees with summaries computed naively from the records', () => {
    forHistories((records, _random, where) => {
      const model = modelOf(records);
      const expected = naive(records);
      assert.ok(
        sameVector(version(model), expected.version),
        where('version() must equal the per-peer maximum over the winners'),
      );
      assert.ok(
        sameVector(inclusiveVersion(model), expected.inclusive),
        where('inclusiveVersion() must equal the per-peer maximum over all records'),
      );
    });
  });

  it('never lets version() exceed inclusiveVersion() for any peer', () => {
    forHistories((records, _random, where) => {
      const model = modelOf(records);
      assertNotBeyond(
        version(model),
        inclusiveVersion(model),
        where('version() must not go beyond inclusiveVersion()'),
      );
    });
  });

  it('never lowers or drops a pair of inclusiveVersion() as records arrive', () => {
    forHistories((records, _random, where) => {
      const model = createModel();
      let before = {};
      for (const [key, recordClock] of records) {
        observe(model, key, recordClock);
        const after = inclusiveVersion(model);
        assertNotBeyond(before, after, where('inclusiveVersion() must only grow'));
        before = after;
      }
    });
  });

  it('does not depend on the order in which records arrive', () => {
    forHistories((records, random, where) => {
      const shuffled = [...records];
      for (let index = shuffled.length - 1; index > 0; index -= 1) {
        const other = random(index + 1);
        [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
      }
      assertSameSummaries(
        modelOf(records),
        modelOf(shuffled),
        where(`a reordered history must give the same vector: ${JSON.stringify(shuffled)}`),
      );
    });
  });

  it('is unchanged by a record observed twice', () => {
    forHistories((records, _random, where) => {
      assertSameSummaries(
        modelOf(records),
        modelOf([...records, ...records]),
        where('observing every record again must change nothing'),
      );
    });
  });

  it('selects nothing from either of its own summaries, once every clock is above (0, 0)', () => {
    forHistories((records, _random, where) => {
      const raised = records.map(([key, recordClock]) => [
        key,
        { ...recordClock, physicalTime: recordClock.physicalTime + 1 },
      ]);
      const model = modelOf(raised);
      assert.deepEqual(
        selectedKeys(model, version(model)),
        [],
        where('an export from version() must select nothing, with every time raised by 1'),
      );
      assert.deepEqual(
        selectedKeys(model, inclusiveVersion(model)),
        [],
        where('an export from inclusiveVersion() must select nothing, with every time raised by 1'),
      );
    });
  });

  it('selects exactly the winners later than their slot, against a naive filter', () => {
    forHistories((records, random, where) => {
      const model = modelOf(records);
      const from = vector(
        Object.fromEntries(
          PEERS.filter(() => random(2) === 0).map((peer) => [peer, [random(6), random(3)]]),
        ),
      );
      const slots = Object.keys(from).length;
      const expected = [...naive(records).winners]
        .filter(([, winner]) => {
          const slot = from[winner.peerId] ?? { physicalTime: 0, logicalCounter: 0 };
          return slots === 0 || pairExceeds(winner, slot);
        })
        .map(([key]) => key)
        .sort();
      assert.deepEqual(
        selectedKeys(model, from),
        expected,
        where(`the export must select the winners later than ${JSON.stringify(from)}`),
      );
    });
  });
});
