/**
 * @file Cases for writes within one millisecond or one commit, and for writes that
 * change nothing.
 *
 * Each case runs on fresh replicas and records its steps through the context
 * the harness supplies.
 */

const { T0, TARGET, OTHER, errorText } = require('./harness.cjs');

/**
 * Register this module's cases.
 *
 * @param add `(id, title, run)`, which registers one case
 */
function addGroupingCases(add) {
  // Several writes within one millisecond, and several writes in one commit.
  add('B-SAME-KEY', 'three writes to one key within one millisecond', (c) => {
    const flock = c.replica('peer-a');
    c.put(flock, TARGET, 'one', undefined, T0);
    c.put(flock, TARGET, 'two');
    c.delete(flock, TARGET);
    c.put(flock, TARGET, 'three');
  });
  add('B-DIFFERENT-KEYS', 'writes to different keys within one millisecond', (c) => {
    const flock = c.replica('peer-a');
    c.put(flock, ['a'], 1, undefined, T0);
    c.put(flock, ['b'], 1);
    c.put(flock, ['c'], 1);
  });
  add('B-TXN', 'three writes inside one txn()', (c) => {
    const flock = c.replica('peer-a');
    const batches = [];
    flock.subscribe((batch) => batches.push({ source: batch.source, events: batch.events.length }));
    c.setWall(T0);
    flock.txn(() => {
      c.put(flock, ['a'], 1);
      c.put(flock, ['b'], 1);
      c.delete(flock, ['a']);
    });
    c.look(flock, ['a'], 'after the transaction');
    c.look(flock, ['b'], 'after the transaction');
    c.note({ event: 'event batches delivered', batches });
  });
  add('B-COMMIT', 'writes grouped by autoDebounceCommit() and commit()', (c) => {
    const flock = c.replica('peer-a');
    const batches = [];
    flock.subscribe((batch) => batches.push({ source: batch.source, events: batch.events.length }));
    c.setWall(T0);
    flock.autoDebounceCommit(60_000);
    c.put(flock, ['a'], 1);
    c.put(flock, ['b'], 1);
    c.delete(flock, ['a']);
    c.note({ event: 'event batches before commit()', batches: [...batches] });
    flock.commit();
    c.look(flock, ['a'], 'after the first commit()');
    c.put(flock, ['c'], 1);
    c.put(flock, ['d'], 1, undefined, T0 + 1);
    c.put(flock, ['e'], 1);
    flock.commit();
    flock.disableAutoDebounceCommit();
    c.note({ event: 'event batches delivered', batches });
  });
  add('B-TXN-THROWS', 'a txn() whose callback throws', (c) => {
    const flock = c.base();
    let caught = null;
    try {
      flock.txn(() => {
        c.put(flock, OTHER, 'inside', T0);
        c.put(flock, TARGET, 'inside', T0);
        throw new Error('probe: abandon the transaction');
      });
    } catch (error) {
      caught = errorText(error);
    }
    c.note({ event: 'txn() threw', threw: caught });
    c.look(flock, OTHER, 'after the failed transaction');
    c.look(flock, TARGET, 'after the failed transaction');
    c.put(flock, ['after'], 'next', T0);
  });

  // Controls: writes that change nothing, and whether they consume a clock.
  add('N-DELETE-MISSING', 'delete a key that was never written', (c) => {
    const flock = c.base();
    c.delete(flock, OTHER, T0 + 5);
    c.put(flock, ['after'], 'next', T0);
  });
  add('N-DELETE-TOMBSTONE', 'delete a key that is already deleted', (c) => {
    const flock = c.base();
    c.delete(flock, TARGET, T0);
    c.delete(flock, TARGET, T0 + 5);
    c.put(flock, ['after'], 'next', T0);
  });
  add('N-PUT-SAME-VALUE', 'put the value the key already holds', (c) => {
    const flock = c.base();
    c.put(flock, TARGET, 'old', T0 + 5);
    c.put(flock, ['after'], 'next', T0);
  });
  add('N-PUT-SAME-OBJECT', 'put an equal object with its keys in another order', (c) => {
    const flock = c.replica('peer-a');
    c.put(flock, TARGET, { a: 1, b: [2, { c: 3, d: 4 }] }, T0, T0);
    c.put(flock, TARGET, { b: [2, { d: 4, c: 3 }], a: 1 }, T0 + 5);
    c.put(flock, ['after'], 'next', T0);
  });
  add('N-PUT-SAME-VALUE-REMOTE', 'put the value another peer wrote', (c) => {
    const remote = c.replica('peer-r');
    c.put(remote, TARGET, 'shared', T0, T0);
    const flock = c.replica('peer-a');
    c.importJson(flock, remote);
    c.put(flock, TARGET, 'shared', T0 + 5);
  });
  add('N-PUT-OVER-TOMBSTONE', 'put over a tombstone, with a lower timestamp', (c) => {
    const flock = c.base();
    c.delete(flock, TARGET, T0);
    c.put(flock, TARGET, 'old', T0 - 5);
  });
  add('N-SET', 'set() allocates as put() does', (c) => {
    const flock = c.replica('peer-a');
    c.set(flock, TARGET, 'one', T0, T0);
    c.set(flock, TARGET, 'two', T0 - 5);
    c.set(flock, TARGET, 'two', T0 + 5);
    c.set(flock, TARGET, 'three', T0 + 5);
  });
}

module.exports = { addGroupingCases };
