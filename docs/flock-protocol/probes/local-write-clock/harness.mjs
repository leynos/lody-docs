/**
 * @file Observation harness for the local write clock probe.
 *
 * It owns the controllable wall clock, loads the pinned package through its
 * published entry point, performs writes while recording what the public API
 * shows before and after, and reopens saved replicas in a fresh process. Only
 * public arguments and public outputs of the package are used.
 */

import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { canonical, parseClock, predictWrite } from './rule.mjs';

const PACKAGE_NAME = '@loro-dev/flock-wasm';
const PACKAGE_VERSION = '0.5.0';

/** The base wall-clock time of every fixture, in milliseconds. */
const T0 = 1_700_000_000_000;
/** A physical time ten 365-day years after `T0`. */
const FAR_FUTURE = T0 + 315_360_000_000;

const TARGET = ['target'];
const OTHER = ['other'];
const RANDOM_PEER = /^[0-9a-f]{64}$/;

// ---------------------------------------------------------------------------
// Wall clock control
// ---------------------------------------------------------------------------

const realDateNow = Date.now;
let wall = T0;

let wallReads = 0;

/**
 * Replace `Date.now()` with the controllable wall clock, counting each read so
 * that a write can show whether it consulted the wall clock at all.
 */
function installWallClock() {
  Date.now = () => {
    wallReads += 1;
    return wall;
  };
}

/** Set the value that the replaced `Date.now()` returns. */
function setWall(ms) {
  wall = ms;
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
  // The probe is an ES module, but the package is loaded through `require`
  // from the scratch project, so that its Node.js CommonJS entry is observed.
  const scratchRequire = createRequire(path.join(process.cwd(), 'package.json'));
  const entry = scratchRequire.resolve(PACKAGE_NAME);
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
    Flock: scratchRequire(entry).Flock,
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

/** Hide a generated peer id in a prediction, which is clock text or an outcome. */
function stableResult(predicted) {
  return predicted === 'no-op' || predicted === 'rejected' ? predicted : stableClock(predicted);
}

/** One key's entry exactly as `exportJson()` gives it, or `null` if it has none. */
function exportedRecord(entries, key) {
  return entries[JSON.stringify(key)] ?? null;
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

/** The inputs of one write, in the order the record lists them. */
function describeWrite(flock, write) {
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
  return step;
}

/**
 * Make the public call for one write. Report what it threw, if anything, and
 * how many times it read the wall clock.
 */
function callWrite(flock, write) {
  const timestamp = write.now === undefined ? [] : [write.now];
  const payload = write.op === 'delete' ? [] : [write.value];
  const readsBefore = wallReads;
  let threw = null;
  try {
    flock[write.op](write.key, ...payload, ...timestamp);
  } catch (error) {
    threw = errorText(error);
  }
  return { threw, wallReads: wallReads - readsBefore };
}

/** Name the outcome of a write from whether the entry changed and the call threw. */
function outcomeOf(changed, threw) {
  if (changed) {
    return threw === null ? 'written' : 'written, but the call threw';
  }
  return threw === null ? 'no-op' : 'rejected';
}

/**
 * Perform one local write and record its inputs, the entry before and after,
 * the outcome, and whether the outcome agrees with `predictWrite`.
 */
function performWrite(flock, write) {
  if (write.wall !== undefined) {
    wall = write.wall;
  }
  // The comparison uses the entry and the peer id exactly as exported. A
  // generated peer id is hidden only in what is recorded, so that two
  // different generated ids cannot pass for one.
  const entries = flock.exportJson().entries;
  const predicted = predictWrite(entries, write, wall, flock.peerId());
  const rawBefore = exportedRecord(entries, write.key);
  const step = describeWrite(flock, write);
  step.before = observe(flock, write.key);
  const call = callWrite(flock, write);
  step.wallReads = call.wallReads;
  step.after = observe(flock, write.key);
  const rawAfter = exportedRecord(flock.exportJson().entries, write.key);
  // Any difference in the exported entry counts as a change: its presence,
  // its value, whether it is a tombstone, and its clock.
  const changed = canonical(rawAfter) !== canonical(rawBefore);
  step.outcome = outcomeOf(changed, call.threw);
  if (call.threw !== null) {
    step.threw = call.threw;
  }
  step.predicted = stableResult(predicted);
  // Only a write that stored an entry and returned normally is compared by
  // its clock. A call that stored an entry and then threw agrees with nothing.
  const observed = step.outcome === 'written' ? (rawAfter?.c ?? null) : step.outcome;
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
  const child = spawnSync(process.execPath, [process.argv[1], '--reopen'], {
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

export {
  FAR_FUTURE,
  OTHER,
  T0,
  TARGET,
  bundleWithClock,
  createContext,
  errorText,
  installWallClock,
  loadPackage,
  observe,
  restoreWallClock,
  runReopenChild,
  setWall,
};
