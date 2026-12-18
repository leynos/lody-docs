/**
 * @file Cases for the time a write offers: no timestamp against the wall clock, an
 * explicit timestamp against the superseded entry, the scope of the rule, and
 * the forms a timestamp argument may take.
 *
 * Each case runs on fresh replicas and records its steps through the context
 * the harness supplies.
 */

import { T0, TARGET, OTHER, errorText, observe } from './harness.mjs';
import { canonical } from './rule.mjs';

/**
 * Register this module's cases.
 *
 * @param add `(id, title, run)`, which registers one case
 */
function addTimeCases(add) {
  add('STUB', 'The stubbed Date.now() governs a write with no timestamp', (c) => {
    const flock = c.replica('peer-a');
    c.put(flock, TARGET, 'first', undefined, T0 + 123);
  });

  // No explicit timestamp: the wall clock against the replica's highest clock.
  const wallCases = [
    ['AHEAD', 'ahead of', T0 + 5],
    ['EQUAL', 'equal to', T0],
    ['BEHIND', 'behind', T0 - 5],
  ];
  for (const [tag, words, wallTime] of wallCases) {
    add(`W-${tag}-PUT`, `put, no timestamp, wall clock ${words} the highest clock`, (c) => {
      const flock = c.base();
      c.put(flock, TARGET, 'new', undefined, wallTime);
    });
    add(`W-${tag}-DELETE`, `delete, no timestamp, wall clock ${words} the highest clock`, (c) => {
      const flock = c.base();
      c.setWall(wallTime);
      c.delete(flock, TARGET);
    });
  }

  // Explicit timestamp against the superseded entry, with the wall clock varied
  // independently to show that it is not consulted.
  const explicitCases = [
    ['LOWER', 'lower than', T0 - 5],
    ['EQUAL', 'equal to', T0],
    ['HIGHER', 'higher than', T0 + 5],
  ];
  const independentWalls = [
    ['WALL-AHEAD', T0 + 60_000],
    ['WALL-BEHIND', T0 - 60_000],
  ];
  for (const [tag, words, now] of explicitCases) {
    for (const [wallTag, wallTime] of independentWalls) {
      const suffix = `explicit timestamp ${words} the superseded entry's (${String(wallTag).toLowerCase()})`;
      add(`X-${tag}-PUT-${wallTag}`, `put, ${suffix}`, (c) => {
        const flock = c.base();
        c.put(flock, TARGET, 'new', now, wallTime);
      });
      add(`X-${tag}-DELETE-${wallTag}`, `delete, ${suffix}`, (c) => {
        const flock = c.base();
        c.setWall(wallTime);
        c.delete(flock, TARGET, now);
      });
    }
  }

  // Scope: the superseded entry, or the replica's highest clock overall?
  for (const [tag, otherTime] of [
    ['100', T0 + 100],
    ['200', T0 + 200],
  ]) {
    add(
      `S-UNRELATED-${tag}`,
      `put above the target's time but below an unrelated key's (T0 + ${tag})`,
      (c) => {
        const flock = c.base();
        c.put(flock, OTHER, 'unrelated', otherTime);
        c.put(flock, TARGET, 'new', T0 + 50);
      },
    );
  }
  add('S-UNRELATED-DELETE', "delete below an unrelated key's time", (c) => {
    const flock = c.base();
    c.put(flock, OTHER, 'unrelated', T0 + 100);
    c.delete(flock, TARGET, T0 + 50);
  });
  add('S-NEW-KEY', "put a new key below the replica's highest clock", (c) => {
    const flock = c.base();
    c.put(flock, OTHER, 'unrelated', T0 + 100);
    c.put(flock, ['fresh'], 'new', T0 - 5);
  });
  add('S-TOMBSTONE-HIGHEST', 'the highest clock belongs to an unrelated tombstone', (c) => {
    const flock = c.base();
    c.put(flock, OTHER, 'unrelated', T0 + 100);
    c.delete(flock, OTHER, T0 + 100);
    c.put(flock, TARGET, 'new', T0 + 50);
  });
  add('S-LOWER-TIME-COUNTER', 'a large counter at a lower physical time is not carried', (c) => {
    const flock = c.base();
    for (let index = 0; index < 5; index += 1) {
      c.put(flock, TARGET, `burst-${index}`, T0);
    }
    c.put(flock, OTHER, 'unrelated', T0 + 100);
    c.put(flock, TARGET, 'new', T0 + 100);
  });
  add('S-PEER-CHANGE', 'setPeerId() does not restart the counter', (c) => {
    const flock = c.base();
    c.put(flock, TARGET, 'second', T0);
    flock.setPeerId('peer-b');
    c.note({ event: "setPeerId('peer-b')" });
    c.put(flock, TARGET, 'third', T0);
    c.put(flock, OTHER, 'fourth', T0 - 5);
  });
  // The forms a timestamp argument may take.
  add('T-FRACTION', 'a fractional timestamp', (c) => {
    const flock = c.base();
    c.put(flock, TARGET, 'one', T0 + 0.9);
    c.put(flock, TARGET, 'two', T0 + 1.9);
    c.put(flock, TARGET, 'three', T0 + 1.1);
  });
  add('T-FRESH-ZERO', 'timestamp 0 on an empty replica', (c) => {
    const flock = c.replica('peer-a');
    c.put(flock, TARGET, 'one', 0, T0);
    c.put(flock, TARGET, 'two', 0);
  });
  add('T-FRESH-NEGATIVE', 'a negative timestamp on an empty replica', (c) => {
    const flock = c.replica('peer-a');
    c.put(flock, TARGET, 'one', -5, T0);
    c.put(flock, TARGET, 'two', 1);
  });
  add('T-FRESH-FRACTION', 'a timestamp below 1 on an empty replica', (c) => {
    const flock = c.replica('peer-a');
    c.put(flock, TARGET, 'one', 0.9, T0);
  });
  add('T-NOT-FINITE', 'timestamps that are not finite numbers', (c) => {
    for (const op of ['put', 'delete']) {
      for (const now of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
        // Unrecorded fixture: the target and an unrelated key, both at T0.
        const flock = c.replica('peer-a');
        flock.put(TARGET, 'old', T0);
        flock.put(OTHER, 'base', T0);
        const before = canonical(flock.exportJson());
        let threw = null;
        try {
          if (op === 'delete') {
            flock.delete(TARGET, now);
          } else {
            flock.put(TARGET, 'new', now);
          }
        } catch (error) {
          threw = errorText(error);
        }
        const wholeExportUnchanged = canonical(flock.exportJson()) === before;
        c.note({
          event: op,
          now: String(now),
          threw,
          entry: observe(flock, TARGET),
          wholeExportUnchanged,
          // The expectation the report counts: a TypeError, and no change.
          holds: wholeExportUnchanged && String(threw).startsWith('TypeError'),
        });
      }
    }
  });
  add('T-MAX-SAFE-INTEGER', 'timestamp 2^53 - 1, the largest safe integer', (c) => {
    const flock = c.base();
    c.put(flock, TARGET, 'one', Number.MAX_SAFE_INTEGER);
    c.put(flock, TARGET, 'two', Number.MAX_SAFE_INTEGER);
  });
  add('T-ABOVE-SAFE-INTEGER', 'timestamp 2^53, beyond the safe integers', (c) => {
    const flock = c.base();
    c.put(flock, TARGET, 'one', 2 ** 53);
    c.put(flock, OTHER, 'two');
  });
  add('T-ENORMOUS', 'timestamp 1e300', (c) => {
    const flock = c.base();
    c.put(flock, TARGET, 'one', 1e300);
    c.put(flock, TARGET, 'two', 1e300);
  });
}

export { addTimeCases };
