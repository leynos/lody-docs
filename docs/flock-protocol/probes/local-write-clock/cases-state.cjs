/**
 * @file Cases for state that arrives from elsewhere: imports of far-future entries,
 * restarts in a fresh process, and merges checked on a second replica.
 *
 * Each case runs on fresh replicas and records its steps through the context
 * the harness supplies.
 */

const { T0, FAR_FUTURE, TARGET, OTHER } = require('./harness.cjs');

/**
 * Register this module's cases.
 *
 * @param add `(id, title, run)`, which registers one case
 */
function addStateCases(add) {
  // After importing an entry whose clock is far in the future.
  add('I-JSON-UNRELATED', 'importJson: far-future entry on an unrelated key', (c) => {
    const remote = c.replicaHolding('peer-r', OTHER, FAR_FUTURE, 2);
    const flock = c.base();
    c.importJson(flock, remote);
    c.put(flock, TARGET, 'new');
    c.delete(flock, TARGET);
    c.put(flock, ['fresh'], 'new', T0 + 5);
  });
  add('I-FILE-UNRELATED', 'importFile: far-future entry on an unrelated key', (c) => {
    const remote = c.replicaHolding('peer-r', OTHER, FAR_FUTURE, 2);
    const flock = c.base();
    flock.importFile(remote.exportFile());
    c.note({ event: 'importFile', into: 'peer-a', from: 'peer-r' });
    c.put(flock, TARGET, 'new');
  });
  add('I-MERGE-UNRELATED', 'merge(): far-future entry on an unrelated key', (c) => {
    const remote = c.replicaHolding('peer-r', OTHER, FAR_FUTURE, 2);
    const flock = c.base();
    flock.merge(remote);
    c.note({ event: 'merge', into: 'peer-a', from: 'peer-r' });
    c.put(flock, TARGET, 'new');
  });
  add('I-JSON-TARGET-PUT', 'far-future entry on the target key, then put', (c) => {
    const remote = c.replicaHolding('peer-r', TARGET, FAR_FUTURE, 2);
    const flock = c.base();
    c.importJson(flock, remote);
    c.put(flock, TARGET, 'new');
  });
  add('I-JSON-TARGET-DELETE', 'far-future entry on the target key, then delete', (c) => {
    const remote = c.replicaHolding('peer-r', TARGET, FAR_FUTURE, 2);
    const flock = c.base();
    c.importJson(flock, remote);
    c.delete(flock, TARGET, T0 + 5);
  });
  add('I-TIME-PASSES', 'wall clock reaches, then passes, the imported time', (c) => {
    const remote = c.replicaHolding('peer-r', OTHER, FAR_FUTURE, 2);
    const flock = c.base();
    c.importJson(flock, remote);
    c.put(flock, TARGET, 'behind', undefined, FAR_FUTURE - 1);
    c.put(flock, TARGET, 'level', undefined, FAR_FUTURE);
    c.put(flock, TARGET, 'past', undefined, FAR_FUTURE + 1);
    c.put(flock, TARGET, 'past again');
  });
  add('I-SAME-TIME-HIGHER-COUNTER', 'imported entry at the same time, higher counter', (c) => {
    const remote = c.replicaHolding('peer-r', OTHER, T0, 9);
    const flock = c.base();
    c.importJson(flock, remote);
    c.put(flock, TARGET, 'new', T0);
  });
  add('I-LOWER-TIME-HIGHER-COUNTER', 'imported entry at a lower time, higher counter', (c) => {
    const remote = c.replicaHolding('peer-r', OTHER, T0 - 100, 9);
    const flock = c.base();
    c.importJson(flock, remote);
    c.put(flock, TARGET, 'new', T0);
  });
  add('I-OWN-PEER-ID', "imported far-future entry bearing the writer's own peer id", (c) => {
    const twin = c.replicaHolding('peer-a', OTHER, FAR_FUTURE, 2);
    const flock = c.base();
    c.importJson(flock, twin);
    c.put(flock, TARGET, 'new');
  });
  add('I-SKIPPED-BY-HOOK', 'far-future entry refused by an import hook', async (c) => {
    const remote = c.replicaHolding('peer-r', OTHER, FAR_FUTURE, 2);
    const flock = c.base();
    await flock.importJson({
      bundle: remote.exportJson(),
      hooks: { preprocess: () => ({ accept: false, reason: 'probe' }) },
    });
    c.look(flock, OTHER, 'after importJson with a refusing preprocess hook');
    c.put(flock, TARGET, 'new');
  });

  // After a restart: the saved replica is reopened in a fresh process.
  const reopenWalls = [
    ['EQUAL', 'equal to', T0],
    ['BEHIND', 'behind', T0 - 5],
    ['AHEAD', 'ahead of', T0 + 5],
  ];
  for (const [tag, words, wallTime] of reopenWalls) {
    add(`R-FILE-${tag}`, `restart, wall clock ${words} the saved highest clock`, (c) => {
      const flock = c.base();
      c.put(flock, TARGET, 'second', T0);
      c.put(flock, OTHER, 'third', T0);
      c.reopen(flock, {
        via: 'exportFile',
        peerId: 'peer-a',
        wallTime,
        writes: [
          { op: 'put', key: TARGET, value: 'after restart' },
          { op: 'delete', key: OTHER, now: T0 - 5 },
        ],
      });
      c.put(flock, TARGET, 'live control', undefined, wallTime);
    });
  }
  add('R-FILE-TOMBSTONE', 'restart when the highest clock belongs to a tombstone', (c) => {
    const flock = c.base();
    c.put(flock, OTHER, 'doomed', T0);
    c.delete(flock, OTHER, T0);
    c.reopen(flock, {
      via: 'exportFile',
      peerId: 'peer-a',
      wallTime: T0,
      writes: [{ op: 'put', key: TARGET, value: 'after restart' }],
    });
  });
  add('R-FILE-OTHER-PEER', 'restart under a different peer id', (c) => {
    const flock = c.base();
    c.put(flock, TARGET, 'second', T0);
    c.reopen(flock, {
      via: 'exportFile',
      peerId: 'peer-b',
      wallTime: T0,
      writes: [{ op: 'put', key: TARGET, value: 'after restart' }],
    });
  });
  add('R-FILE-NO-PEER', 'restart with the peer id omitted', (c) => {
    const flock = c.base();
    c.put(flock, TARGET, 'second', T0);
    c.reopen(flock, {
      via: 'exportFile',
      peerId: null,
      wallTime: T0,
      writes: [{ op: 'put', key: TARGET, value: 'after restart' }],
    });
  });
  add('R-FILE-FUTURE', 'restart after importing a far-future entry', (c) => {
    const remote = c.replicaHolding('peer-r', OTHER, FAR_FUTURE, 2);
    const flock = c.base();
    c.importJson(flock, remote);
    c.reopen(flock, {
      via: 'exportFile',
      peerId: 'peer-a',
      wallTime: T0 + 5,
      writes: [{ op: 'put', key: TARGET, value: 'after restart' }],
    });
  });
  add('R-JSON', 'restart from a JSON export', (c) => {
    const flock = c.base();
    c.put(flock, TARGET, 'second', T0);
    c.reopen(flock, {
      via: 'exportJson',
      peerId: 'peer-a',
      wallTime: T0 - 5,
      writes: [{ op: 'put', key: TARGET, value: 'after restart' }],
    });
  });
  // Does a local write that the rule lifts actually win on another replica?
  add('M-LOWER-PUT', 'a lower-timestamp put merges over the old row elsewhere', (c) => {
    const flock = c.base();
    const witness = c.replica('peer-z');
    c.importJson(witness, flock);
    c.put(flock, TARGET, 'new', T0 - 5);
    c.importJson(witness, flock);
    c.look(witness, TARGET, 'the witness after merging the replacement');
  });
  add('M-LOWER-DELETE', 'a lower-timestamp delete merges over the old row elsewhere', (c) => {
    const flock = c.base();
    const witness = c.replica('peer-z');
    c.importJson(witness, flock);
    c.delete(flock, TARGET, T0 - 5);
    c.importJson(witness, flock);
    c.look(witness, TARGET, 'the witness after merging the tombstone');
  });
  add('M-FAST-CLIENT', 'an on-time write over a row from a fast device clock', (c) => {
    const client = c.replica('zz-client');
    c.put(client, TARGET, 'client', undefined, FAR_FUTURE);
    const daemon = c.replica('aa-daemon');
    c.importJson(daemon, client);
    c.put(daemon, TARGET, 'daemon', T0, T0);
    c.importJson(client, daemon);
    c.look(client, TARGET, "the client after merging the daemon's write");
  });
}

module.exports = { addStateCases };
