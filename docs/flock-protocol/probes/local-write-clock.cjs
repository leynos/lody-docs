#!/usr/bin/env node
/**
 * Black-box probe: which clock does `@loro-dev/flock-wasm` 0.5.0 give a local
 * write?
 *
 * The probe calls only the package's published entry point, passes only public
 * arguments and reads only public outputs. It never reads the package's
 * implementation. It also carries an independent statement of the allocation
 * rule (`predictWrite`), written from the observations, and checks every
 * observed clock against it.
 *
 * Run it from a scratch project that has the pinned package installed:
 *
 *     mkdir flock-probe && cd flock-probe && npm init -y
 *     npm install --ignore-scripts --save-exact @loro-dev/flock-wasm@0.5.0
 *     node /path/to/lody-docs/docs/flock-protocol/probes/local-write-clock.cjs \
 *       > results-local-write-clock.json
 *
 * The package is resolved from the working directory, so nothing is added to
 * this repository's dependencies. The exit status is non-zero when any
 * observation disagrees with the rule.
 */

const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const PACKAGE_NAME = '@loro-dev/flock-wasm';
const PACKAGE_VERSION = '0.5.0';

/** The base wall-clock time of every fixture, in milliseconds. */
const T0 = 1_700_000_000_000;
/** A physical time ten 365-day years after `T0`. */
const FAR_FUTURE = T0 + 315_360_000_000;
/** The largest logical counter the package accepted. */
const COUNTER_MAX = 2n ** 63n - 1n;
/** The largest physical time the package accepted in a clock string. */
const TIME_MAX = 2n ** 63n - 1n;

const TARGET = ['target'];
const OTHER = ['other'];
const RANDOM_PEER = /^[0-9a-f]{64}$/;

// ---------------------------------------------------------------------------
// Wall clock control
// ---------------------------------------------------------------------------

const realDateNow = Date.now;
let wall = T0;

/** Replace `Date.now()` with the controllable wall clock. */
function installWallClock() {
  Date.now = () => wall;
}

/** Put the real `Date.now()` back. */
function restoreWallClock() {
  Date.now = realDateNow;
}

// ---------------------------------------------------------------------------
// Package loading
// ---------------------------------------------------------------------------

/**
 * Load the published CommonJS entry point from the working directory and
 * confirm that it is the pinned release.
 */
function loadPackage() {
  const entry = require.resolve(PACKAGE_NAME, { paths: [process.cwd()] });
  const root = path.dirname(path.dirname(entry));
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  if (manifest.name !== PACKAGE_NAME || manifest.version !== PACKAGE_VERSION) {
    throw new Error(
      `expected ${PACKAGE_NAME}@${PACKAGE_VERSION}, found ${manifest.name}@${manifest.version}`,
    );
  }
  let integrity = null;
  const lockPath = path.join(process.cwd(), 'package-lock.json');
  if (fs.existsSync(lockPath)) {
    const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
    integrity = lock.packages?.[`node_modules/${PACKAGE_NAME}`]?.integrity ?? null;
  }
  return {
    Flock: require(entry).Flock,
    description: {
      name: manifest.name,
      version: manifest.version,
      licence: manifest.license,
      entry: path.relative(root, entry),
      integrity,
    },
  };
}

// ---------------------------------------------------------------------------
// The rule under test, stated independently of the package
// ---------------------------------------------------------------------------

/** Split exported clock text into its three parts. */
function parseClock(text) {
  const first = text.indexOf(',');
  const second = text.indexOf(',', first + 1);
  return {
    time: BigInt(text.slice(0, first)),
    counter: BigInt(text.slice(first + 1, second)),
    peer: text.slice(second + 1),
  };
}

/** Whether clock `a` precedes clock `b` in physical time, then counter. */
function precedes(a, b) {
  return a.time < b.time || (a.time === b.time && a.counter < b.counter);
}

/**
 * The replica's highest clock: the greatest (physical time, counter) pair
 * among every stored entry, whoever wrote it, tombstones included. An empty
 * replica starts at (0, 0).
 */
function highestClock(entries) {
  let highest = { time: 0n, counter: 0n };
  for (const record of Object.values(entries)) {
    const clock = parseClock(record.c);
    if (precedes(highest, clock)) {
      highest = clock;
    }
  }
  return highest;
}

/** JSON text with object keys sorted, for comparing values structurally. */
function canonical(value) {
  if (Array.isArray(value)) {
    return `[${value.map(canonical).join(',')}]`;
  }
  if (value !== null && typeof value === 'object') {
    const keys = Object.keys(value).sort();
    return `{${keys.map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

/** The physical time a write offers: the argument if given, else the wall. */
function offeredTime(now, wallTime) {
  const offered = BigInt(Math.trunc(now === undefined ? wallTime : now));
  return offered > TIME_MAX ? TIME_MAX : offered;
}

/**
 * Predict the result of one local write.
 *
 * @param entries the replica's stored entries before the write, as exported
 * @param write `{ op, key, value, now }`
 * @param wallTime the value `Date.now()` returns
 * @param peer the replica's peer id
 * @returns `'no-op'`, `'rejected'`, or the clock text the write receives
 */
function predictWrite(entries, write, wallTime, peer) {
  // The clock is worked out first: at the counter limit even a write that
  // would otherwise change nothing is rejected.
  const highest = highestClock(entries);
  const offered = offeredTime(write.now, wallTime);
  if (offered <= highest.time && highest.counter === COUNTER_MAX) {
    return 'rejected';
  }
  const existing = entries[JSON.stringify(write.key)];
  if (write.op === 'delete') {
    if (existing === undefined || !('d' in existing)) {
      return 'no-op';
    }
  } else if (
    existing !== undefined &&
    'd' in existing &&
    canonical(existing.d) === canonical(write.value)
  ) {
    return 'no-op';
  }
  if (offered > highest.time) {
    return `${offered},0,${peer}`;
  }
  return `${highest.time},${highest.counter + 1n},${peer}`;
}

// ---------------------------------------------------------------------------
// Observation
// ---------------------------------------------------------------------------

/** Hide a generated peer id, which differs on every run. */
function stablePeer(peer) {
  return RANDOM_PEER.test(peer) ? '<random 64-hex peer id>' : peer;
}

/** Hide a generated peer id inside clock text. */
function stableClock(text) {
  const clock = parseClock(text);
  return `${clock.time},${clock.counter},${stablePeer(clock.peer)}`;
}

/** Describe a thrown value as one line of text. */
function errorText(error) {
  return String(error).split('\n')[0];
}

/**
 * Observe one key: the exported clock text, whether the entry is missing, a
 * value or a tombstone, and what `getEntry()` reports.
 */
function observe(flock, key) {
  const record = flock.exportJson().entries[JSON.stringify(key)];
  const seen = { state: 'missing', clock: null };
  if (record !== undefined) {
    seen.state = 'd' in record ? 'value' : 'tombstone';
    seen.clock = stableClock(record.c);
    if ('d' in record) {
      seen.value = record.d;
    }
  }
  try {
    const entry = flock.getEntry(key);
    if (entry === undefined) {
      seen.getEntry = null;
    } else {
      const { physicalTime, logicalCounter, peerId } = entry.clock;
      seen.getEntry = `${physicalTime},${logicalCounter},${stablePeer(peerId)}`;
    }
  } catch (error) {
    seen.getEntry = { threw: errorText(error) };
  }
  return seen;
}

/** Read `getMaxPhysicalTime()`, which is recorded as a diagnostic only. */
function maxPhysicalTime(flock) {
  try {
    return flock.getMaxPhysicalTime();
  } catch (error) {
    return { threw: errorText(error) };
  }
}

/**
 * Perform one local write and record its inputs, the entry before and after,
 * the outcome, and whether the outcome agrees with `predictWrite`.
 */
function performWrite(flock, write) {
  if (write.wall !== undefined) {
    wall = write.wall;
  }
  const entries = flock.exportJson().entries;
  const predicted = predictWrite(entries, write, wall, stablePeer(flock.peerId()));
  const before = observe(flock, write.key);
  const step = {
    replica: stablePeer(flock.peerId()),
    op: write.op,
    key: write.key,
  };
  if (write.op !== 'delete') {
    step.value = write.value;
  }
  step.now = write.now === undefined ? 'omitted' : write.now;
  step.wall = wall;
  step.before = before;
  let threw = null;
  try {
    const args = write.now === undefined ? [] : [write.now];
    if (write.op === 'delete') {
      flock.delete(write.key, ...args);
    } else {
      flock[write.op](write.key, write.value, ...args);
    }
  } catch (error) {
    threw = errorText(error);
  }
  const after = observe(flock, write.key);
  const changed = after.clock !== before.clock;
  step.after = after;
  if (changed) {
    step.outcome = threw === null ? 'written' : 'written, but the call threw';
  } else {
    step.outcome = threw === null ? 'no-op' : 'rejected';
  }
  if (threw !== null) {
    step.threw = threw;
  }
  step.predicted = predicted;
  const observed = changed ? after.clock : step.outcome;
  step.agrees = observed === predicted;
  step.maxPhysicalTime = maxPhysicalTime(flock);
  return step;
}

/** Read every line of standard input as one string. */
function readStandardInput() {
  return fs.readFileSync(0, 'utf8');
}

/**
 * Child mode: open a saved replica in this fresh process and perform the
 * requested writes. The request arrives as JSON on standard input.
 */
function runReopenChild() {
  const request = JSON.parse(readStandardInput());
  wall = request.wall;
  installWallClock();
  try {
    const { Flock } = loadPackage();
    let flock;
    if (request.via === 'exportFile') {
      const bytes = Uint8Array.from(Buffer.from(request.payload, 'base64'));
      flock =
        request.peerId === null ? Flock.fromFile(bytes) : Flock.fromFile(bytes, request.peerId);
    } else {
      flock = Flock.fromJson(request.payload, request.peerId);
    }
    const steps = request.writes.map((write) => performWrite(flock, write));
    process.stdout.write(JSON.stringify({ pid: process.pid, steps }));
  } finally {
    restoreWallClock();
  }
}

/**
 * Save a replica, open the saved form in a fresh Node.js process, and perform
 * `writes` there.
 *
 * @returns the steps the child recorded, after one step describing the reopen
 */
function reopenInFreshProcess(flock, { via, peerId, wallTime, writes }) {
  const payload =
    via === 'exportFile' ? Buffer.from(flock.exportFile()).toString('base64') : flock.exportJson();
  const child = spawnSync(process.execPath, [__filename, '--reopen'], {
    input: JSON.stringify({ via, payload, peerId, wall: wallTime, writes }),
    encoding: 'utf8',
    cwd: process.cwd(),
  });
  if (child.status !== 0) {
    throw new Error(`reopen child failed: ${child.stderr}`);
  }
  const reply = JSON.parse(child.stdout);
  const opened = via === 'exportFile' ? 'Flock.fromFile(exportFile())' : 'Flock.fromJson';
  return [
    {
      event: `reopened with ${opened} in a fresh process`,
      peerId: peerId === null ? 'omitted' : peerId,
      freshProcess: reply.pid !== process.pid,
      wall: wallTime,
    },
    ...reply.steps,
  ];
}

// ---------------------------------------------------------------------------
// Case plumbing
// ---------------------------------------------------------------------------

/** Build the helpers one case uses to act on replicas and record steps. */
function createContext(Flock, steps) {
  const record = (step) => {
    steps.push(step);
    return step;
  };
  const write = (op) => (flock, key, value, now, wallTime) =>
    record(performWrite(flock, { op, key, value, now, wall: wallTime }));
  const context = {
    steps,
    /** Open an empty replica with a fixed peer id. */
    replica: (peerId) => new Flock(peerId),
    /** Set the value that `Date.now()` returns. */
    setWall: (ms) => {
      wall = ms;
    },
    put: write('put'),
    set: write('set'),
    /** Delete a key, with an optional explicit timestamp. */
    delete: (flock, key, now) => record(performWrite(flock, { op: 'delete', key, now })),
    /** Record something that is not a local write. */
    note: record,
    /** Record the current entry for a key on a replica. */
    look: (flock, key, event) =>
      record({ event, replica: stablePeer(flock.peerId()), key, entry: observe(flock, key) }),
    /**
     * Build a replica holding one entry with a chosen clock, using only local
     * writes: `counter + 1` puts at one explicit time.
     */
    replicaHolding: (peerId, key, time, counter = 0) => {
      const flock = new Flock(peerId);
      for (let index = 0; index <= counter; index += 1) {
        flock.put(key, `${peerId}-${index}`, time);
      }
      record({ event: 'fixture replica', replica: peerId, key, entry: observe(flock, key) });
      return flock;
    },
    /** Import one replica's JSON export into another. */
    importJson: (into, from) => {
      into.importJson(from.exportJson());
      record({
        event: 'importJson',
        into: stablePeer(into.peerId()),
        from: stablePeer(from.peerId()),
        maxPhysicalTime: maxPhysicalTime(into),
      });
    },
    /** The opening state of most cases: one replica holding `TARGET` at (T0, 0). */
    base: () => {
      const flock = new Flock('peer-a');
      context.put(flock, TARGET, 'old', T0, T0);
      return flock;
    },
    /** Save `flock`, reopen it in a fresh process, and write there. */
    reopen: (flock, options) => {
      for (const step of reopenInFreshProcess(flock, options)) {
        record(step);
      }
    },
  };
  return context;
}

/**
 * Build a one-entry JSON bundle whose clock text is chosen by the caller. The
 * bundle is a real export in which only the `c` field is replaced.
 */
function bundleWithClock(Flock, clockText) {
  const source = new Flock('peer-r');
  source.put(['seed'], 'seed', T0);
  const bundle = source.exportJson();
  bundle.entries[JSON.stringify(['seed'])].c = clockText;
  return bundle;
}

// ---------------------------------------------------------------------------
// Cases
// ---------------------------------------------------------------------------

/** Define every case. Each runs on fresh replicas. */
function defineCases(Flock) {
  const cases = [];
  const add = (id, title, run) => cases.push({ id, title, run });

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
      const suffix = `explicit timestamp ${words} the superseded entry's (${wallTag.toLowerCase()})`;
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

  // Counter boundaries, seeded through a JSON import.
  const seededCounters = [
    ['2^31 - 1', 2n ** 31n - 1n],
    ['2^32 - 1', 2n ** 32n - 1n],
    ['2^53 - 2', 2n ** 53n - 2n],
    ['2^63 - 3', 2n ** 63n - 3n],
    ['2^63 - 1', 2n ** 63n - 1n],
  ];
  for (const [label, counter] of seededCounters) {
    for (const peer of ['peer-r', 'peer-a']) {
      const id = `O-COUNTER-${label.replaceAll(' ', '')}-${peer === 'peer-r' ? 'REMOTE' : 'OWN'}`;
      add(id, `highest counter seeded at ${label} by ${peer}`, (c) => {
        const flock = c.replica('peer-a');
        flock.importJson(bundleWithClock(Flock, `${T0},${counter},${peer}`));
        c.look(flock, ['seed'], 'seeded by importJson');
        c.put(flock, TARGET, 'one', T0, T0);
        c.put(flock, TARGET, 'two', T0);
        c.put(flock, TARGET, 'three', T0 - 5);
        c.delete(flock, TARGET, T0);
        c.put(flock, TARGET, 'advancing control', T0 + 1);
        c.put(flock, TARGET, 'after the control', T0 + 1);
      });
    }
  }
  add('O-LIMIT-NO-OPS', 'writes that would change nothing, at the counter limit', (c) => {
    const flock = c.replica('peer-a');
    flock.importJson(bundleWithClock(Flock, `${T0},${COUNTER_MAX},peer-r`));
    c.look(flock, ['seed'], 'seeded by importJson');
    c.put(flock, ['seed'], 'seed', T0, T0);
    c.delete(flock, ['never-written'], T0);
    c.put(flock, ['seed'], 'seed', T0 + 1);
    c.delete(flock, ['never-written'], T0 + 1);
    c.look(flock, ['seed'], 'after the four writes');
  });
  add('O-COUNTER-RESTART', 'a counter above 2^32 survives a restart', (c) => {
    const flock = c.replica('peer-a');
    flock.importJson(bundleWithClock(Flock, `${T0},${2n ** 32n + 7n},peer-a`));
    c.look(flock, ['seed'], 'seeded by importJson');
    c.reopen(flock, {
      via: 'exportFile',
      peerId: 'peer-a',
      wallTime: T0,
      writes: [{ op: 'put', key: TARGET, value: 'after restart' }],
    });
  });
  add('O-IMPORT-REJECTED', 'clock text that importJson refuses', (c) => {
    const refused = [
      `${T0},${2n ** 63n},peer-r`,
      `${T0},${2n ** 64n - 1n},peer-r`,
      `${T0},-1,peer-r`,
      `${T0},1.5,peer-r`,
      `${2n ** 63n},0,peer-r`,
      '-1,0,peer-r',
      `${T0}.5,0,peer-r`,
    ];
    for (const clockText of refused) {
      const flock = c.replica('peer-a');
      let threw = null;
      try {
        flock.importJson(bundleWithClock(Flock, clockText));
      } catch (error) {
        threw = errorText(error);
      }
      c.note({ event: 'importJson', clockText, threw, entry: observe(flock, ['seed']) });
    }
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
    for (const now of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      const flock = c.replica('peer-a');
      flock.put(OTHER, 'base', T0);
      let threw = null;
      try {
        flock.put(TARGET, 'new', now);
      } catch (error) {
        threw = errorText(error);
      }
      c.note({ event: 'put', now: String(now), threw, entry: observe(flock, TARGET) });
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

  return cases;
}

// ---------------------------------------------------------------------------
// Seeded replay: the rule against a long mixed history
// ---------------------------------------------------------------------------

/** A small deterministic pseudo-random generator (mulberry32). */
function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = state;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
  };
}

/** Whether exported record `a` loses to `b` under the documented merge order. */
function losesTo(a, b) {
  const left = parseClock(a.c);
  const right = parseClock(b.c);
  if (left.time !== right.time || left.counter !== right.counter) {
    return precedes(left, right);
  }
  return left.peer < right.peer;
}

/** Apply a predicted write to a modelled replica. */
function applyToModel(model, write, wallTime, peer) {
  const predicted = predictWrite(model, write, wallTime, peer);
  if (predicted !== 'no-op' && predicted !== 'rejected') {
    const record = { c: predicted };
    if (write.op !== 'delete') {
      record.d = write.value;
    }
    model[JSON.stringify(write.key)] = record;
  }
  return predicted;
}

/** Compare a replica's whole export with its model, key by key. */
function differences(flock, model) {
  const actual = flock.exportJson().entries;
  const keys = new Set([...Object.keys(actual), ...Object.keys(model)]);
  const found = [];
  for (const key of keys) {
    if (canonical(actual[key] ?? null) !== canonical(model[key] ?? null)) {
      found.push({ key, actual: actual[key] ?? null, model: model[key] ?? null });
    }
  }
  return found;
}

/**
 * Drive two replicas through a long seeded history of writes, imports and
 * reopenings, predicting every clock from the rule before observing it.
 */
function runReplay(Flock, seed, operations) {
  const random = createRandom(seed);
  const pick = (count) => Math.floor(random() * count);
  const keys = [['a'], ['b'], ['c'], ['d']];
  let local = new Flock('peer-m');
  const remote = new Flock('peer-r');
  const localModel = {};
  const remoteModel = {};
  const counts = { localWrites: 0, localNoOps: 0, remoteWrites: 0, imports: 0, reopenings: 0 };
  const disagreements = [];
  wall = T0;

  const writeBoth = (flock, model, peer, write) => {
    const predicted = applyToModel(model, write, wall, peer);
    const args = write.now === undefined ? [] : [write.now];
    if (write.op === 'delete') {
      flock.delete(write.key, ...args);
    } else {
      flock.put(write.key, write.value, ...args);
    }
    return predicted;
  };
  const randomWrite = (spread) => {
    const write = { op: random() < 0.3 ? 'delete' : 'put', key: keys[pick(keys.length)] };
    if (write.op === 'put') {
      write.value = pick(3);
    }
    if (random() < 0.7) {
      write.now = wall + pick(2 * spread + 1) - spread;
    }
    return write;
  };

  for (let index = 0; index < operations; index += 1) {
    wall += pick(4) - 1;
    const choice = random();
    if (choice < 0.6) {
      const predicted = writeBoth(local, localModel, 'peer-m', randomWrite(3));
      counts[predicted === 'no-op' ? 'localNoOps' : 'localWrites'] += 1;
    } else if (choice < 0.8) {
      writeBoth(remote, remoteModel, 'peer-r', randomWrite(40));
      counts.remoteWrites += 1;
    } else if (choice < 0.95) {
      local.importJson(remote.exportJson());
      for (const [key, record] of Object.entries(remoteModel)) {
        if (localModel[key] === undefined || losesTo(localModel[key], record)) {
          localModel[key] = record;
        }
      }
      counts.imports += 1;
    } else {
      local = Flock.fromFile(local.exportFile(), 'peer-m');
      counts.reopenings += 1;
    }
    const found = [...differences(local, localModel), ...differences(remote, remoteModel)];
    if (found.length > 0 && disagreements.length < 5) {
      disagreements.push({ operation: index, found });
    }
  }
  return {
    seed,
    operations,
    counts,
    comparison: "after every operation, each replica's whole JSON export against the rule",
    disagreements,
  };
}

// ---------------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------------

/** Render the results with one recorded step per line. */
function render(document) {
  const { cases, ...head } = document;
  const lines = ['{'];
  for (const [key, value] of Object.entries(head)) {
    lines.push(`  ${JSON.stringify(key)}: ${JSON.stringify(value)},`);
  }
  lines.push('  "cases": [');
  cases.forEach((entry, caseIndex) => {
    lines.push('    {');
    lines.push(`      "id": ${JSON.stringify(entry.id)},`);
    lines.push(`      "title": ${JSON.stringify(entry.title)},`);
    lines.push('      "steps": [');
    entry.steps.forEach((step, stepIndex) => {
      const comma = stepIndex === entry.steps.length - 1 ? '' : ',';
      lines.push(`        ${JSON.stringify(step)}${comma}`);
    });
    lines.push('      ]');
    lines.push(caseIndex === cases.length - 1 ? '    }' : '    },');
  });
  lines.push('  ]');
  lines.push('}');
  return `${lines.join('\n')}\n`;
}

/** Run every case and the replay, print the results, and set the exit status. */
async function main() {
  installWallClock();
  try {
    const { Flock, description } = loadPackage();
    const results = [];
    for (const { id, title, run } of defineCases(Flock)) {
      const steps = [];
      wall = T0;
      await run(createContext(Flock, steps));
      results.push({ id, title, steps });
    }
    const replay = runReplay(Flock, 20_261_217, 4000);
    const writes = results.flatMap((entry) => entry.steps.filter((step) => 'agrees' in step));
    const disagreeing = writes.filter((step) => !step.agrees).length;
    const document = {
      probe: 'local-write-clock',
      package: description,
      runtime: { node: process.version },
      constants: { T0, FAR_FUTURE },
      notes: [
        'Clock text is "physicalTime,logicalCounter,peerId", as exportJson() gives it.',
        'Date.now() is replaced before the package loads; "wall" is the value it returns.',
        '"predicted" comes from predictWrite() in the probe source, not from the package.',
        'maxPhysicalTime is a diagnostic reading of getMaxPhysicalTime().',
      ],
      summary: {
        cases: results.length,
        localWrites: writes.length,
        writesDisagreeingWithRule: disagreeing,
        replayDisagreements: replay.disagreements.length,
      },
      replay,
      cases: results,
    };
    process.stdout.write(render(document));
    if (disagreeing > 0 || replay.disagreements.length > 0) {
      process.exitCode = 1;
    }
  } finally {
    restoreWallClock();
  }
}

if (process.argv.includes('--reopen')) {
  runReopenChild();
} else {
  main().catch((error) => {
    process.stderr.write(`${error.stack ?? error}\n`);
    process.exitCode = 2;
  });
}
