/**
 * @file A seeded, randomized comparison of a Flock implementation with the
 * version summary rules of `rule.mjs`.
 *
 * Several replicas write, delete, import one another's exports and merge, in
 * an order drawn from a seeded generator. After every step the two vectors
 * the implementation reports are compared with the two the rule module
 * computes, and every incremental export is compared with the keys the rule
 * selects. This module does not load the package: `runComparison` takes the
 * `Flock` class to drive.
 */
import {
  createModel,
  inclusiveVersion,
  observe,
  parseClock,
  sameVector,
  selectedKeys,
  version,
} from './rule.mjs';

/** The shape of one seeded comparison. */
const DEFAULTS = { runs: 300, stepsPerRun: 60, replicas: 4 };
const KEYS = ['a', 'b', 'c', 'd', 'e'];
/** At most this many disagreements are kept in full. */
const KEPT = 20;

/**
 * A seeded generator of whole numbers (mulberry32), so that a run can be
 * repeated exactly.
 *
 * @param {number} seed
 * @returns {(bound: number) => number} a function returning a number in [0, bound)
 */
function createRandom(seed) {
  let state = seed | 0;
  return (bound) => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) % bound;
  };
}

/** Tell the model about every record of a JSON bundle. */
function observeBundle(model, bundle) {
  for (const [key, record] of Object.entries(bundle.entries)) {
    observe(model, key, parseClock(record.c));
  }
}

/** A local `put` or `delete` at a random time, on a random key. */
function localWrite(random, { flock, model }) {
  const key = [KEYS[random(KEYS.length)]];
  const before = JSON.stringify(flock.getEntry(key));
  if (random(4) === 0) {
    flock.delete(key, random(50));
  } else {
    flock.put(key, random(1000), random(50));
  }
  const entry = flock.getEntry(key);
  if (JSON.stringify(entry) !== before) {
    observe(model, JSON.stringify(key), entry.clock);
  }
  return null;
}

/** Import the whole export of a replica chosen at random. */
function fullImport(random, target, replicas) {
  const source = replicas[random(replicas.length)];
  const bundle = source.flock.exportJson();
  observeBundle(target.model, bundle);
  target.flock.importJson(JSON.parse(JSON.stringify(bundle)));
  return null;
}

/**
 * Import what a replica chosen at random exports from one of the receiver's
 * own summaries, passed through JSON text. Returns a description when the
 * exported keys are not the keys the rule selects.
 */
function incrementalImport(random, target, replicas) {
  const source = replicas[random(replicas.length)];
  const summary = random(2) ? target.flock.version() : target.flock.inclusiveVersion();
  const from = JSON.parse(JSON.stringify(summary));
  const bundle = source.flock.exportJson(from);
  const exported = Object.keys(bundle.entries).sort();
  const selected = selectedKeys(source.model, from);
  observeBundle(target.model, bundle);
  target.flock.importJson(bundle);
  if (JSON.stringify(exported) === JSON.stringify(selected)) {
    return null;
  }
  return { kind: 'export', from, exported, selected };
}

/** Merge another replica into the target. Returns false when none was merged. */
function mergeOther(random, target, replicas) {
  const source = replicas[random(replicas.length)];
  if (source === target) {
    return false;
  }
  observeBundle(target.model, source.flock.exportJson());
  target.flock.merge(source.flock);
  return null;
}

/** Take one step on a replica chosen at random. */
function takeStep(random, replicas) {
  const target = replicas[random(replicas.length)];
  const choice = random(10);
  let outcome;
  if (choice < 4) {
    outcome = localWrite(random, target);
  } else if (choice < 7) {
    outcome = fullImport(random, target, replicas);
  } else if (choice < 9) {
    outcome = incrementalImport(random, target, replicas);
  } else {
    outcome = mergeOther(random, target, replicas);
  }
  return { target, outcome };
}

/** Compare the replica's reported vectors with the rule's. */
function compareSummaries({ flock, model }) {
  const reported = { version: flock.version(), inclusive: flock.inclusiveVersion() };
  const computed = { version: version(model), inclusive: inclusiveVersion(model) };
  const agrees =
    sameVector(reported.version, computed.version) &&
    sameVector(reported.inclusive, computed.inclusive);
  return { reported, computed, agrees, differ: !sameVector(reported.version, reported.inclusive) };
}

/**
 * Run one seeded comparison.
 *
 * @param Flock the class to drive: the package's, or a stand-in
 * @param {number} seed
 * @param {{ runs?: number, stepsPerRun?: number, replicas?: number }} [options]
 * @returns the counts, and the first disagreements in full
 */
function runComparison(Flock, seed, options = {}) {
  const { runs, stepsPerRun, replicas: count } = { ...DEFAULTS, ...options };
  const random = createRandom(seed);
  const result = {
    seed,
    runs,
    stepsPerRun,
    replicas: count,
    statesCompared: 0,
    statesWithDifferingSummaries: 0,
    disagreementCount: 0,
    disagreements: [],
  };
  const disagree = (detail) => {
    result.disagreementCount += 1;
    if (result.disagreements.length < KEPT) {
      result.disagreements.push(detail);
    }
  };
  for (let run = 0; run < runs; run += 1) {
    const replicas = Array.from({ length: count }, (_, index) => ({
      flock: new Flock(`p${index}`),
      model: createModel(),
    }));
    for (let step = 0; step < stepsPerRun; step += 1) {
      const { target, outcome } = takeStep(random, replicas);
      if (outcome === false) {
        continue;
      }
      if (outcome !== null) {
        disagree({ run, step, ...outcome });
      }
      const compared = compareSummaries(target);
      result.statesCompared += 1;
      result.statesWithDifferingSummaries += compared.differ ? 1 : 0;
      if (!compared.agrees) {
        disagree({
          run,
          step,
          kind: 'summary',
          reported: compared.reported,
          computed: compared.computed,
        });
      }
    }
  }
  return result;
}

export { createRandom, DEFAULTS, runComparison };
