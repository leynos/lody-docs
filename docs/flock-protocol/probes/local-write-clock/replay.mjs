/**
 * @file Seeded replay: the rule against a long mixed history.
 *
 * Two replicas are driven through thousands of writes, imports and
 * reopenings. Every clock is predicted from the rule before it is observed,
 * and each replica's whole export is compared with its model after every
 * operation.
 */

import { T0, setWall } from './harness.mjs';
import { applyToModel, canonical, losesTo } from './rule.mjs';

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

/** The keys the replayed writes are drawn from. */
const KEYS = [['a'], ['b'], ['c'], ['d']];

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

/** Draw one random write whose timestamp, if any, lies within `spread` of the wall. */
function randomWrite(random, wall, spread) {
  const pick = (count) => Math.floor(random() * count);
  const write = { op: random() < 0.3 ? 'delete' : 'put', key: KEYS[pick(KEYS.length)] };
  if (write.op === 'put') {
    write.value = pick(3);
  }
  if (random() < 0.7) {
    write.now = wall + pick(2 * spread + 1) - spread;
  }
  return write;
}

/** Predict one write from the replica's model, then make it on the replica. */
function writeTo(replica, write, wall) {
  const predicted = applyToModel(replica.model, write, wall, replica.peer);
  const timestamp = write.now === undefined ? [] : [write.now];
  const payload = write.op === 'delete' ? [] : [write.value];
  replica.flock[write.op](write.key, ...payload, ...timestamp);
  return predicted;
}

/** Import all that the source holds, into the target and into its model. */
function importAll(target, source) {
  target.flock.importJson(source.flock.exportJson());
  for (const [key, record] of Object.entries(source.model)) {
    const held = target.model[key];
    if (held === undefined || losesTo(held, record)) {
      target.model[key] = record;
    }
  }
}

/**
 * Perform the operation that the next random draw selects.
 *
 * @returns the name of the count the operation belongs to
 */
function replayStep(state, wall) {
  const { Flock, random, local, remote } = state;
  const choice = random();
  if (choice < 0.6) {
    const predicted = writeTo(local, randomWrite(random, wall, 3), wall);
    return predicted === 'no-op' ? 'localNoOps' : 'localWrites';
  }
  if (choice < 0.8) {
    const predicted = writeTo(remote, randomWrite(random, wall, 40), wall);
    return predicted === 'no-op' ? 'remoteNoOps' : 'remoteWrites';
  }
  if (choice < 0.95) {
    importAll(local, remote);
    return 'imports';
  }
  local.flock = Flock.fromFile(local.flock.exportFile(), local.peer);
  return 'reopenings';
}

/**
 * Drive two replicas through a long seeded history of writes, imports and
 * reopenings, predicting every clock from the rule before observing it.
 */
function runReplay(Flock, seed, operations) {
  const random = createRandom(seed);
  const local = { flock: new Flock('peer-m'), model: {}, peer: 'peer-m' };
  const remote = { flock: new Flock('peer-r'), model: {}, peer: 'peer-r' };
  const state = { Flock, random, local, remote };
  const counts = {
    localWrites: 0,
    localNoOps: 0,
    remoteWrites: 0,
    remoteNoOps: 0,
    imports: 0,
    reopenings: 0,
  };
  const disagreements = [];
  let wall = T0;
  setWall(wall);

  for (let index = 0; index < operations; index += 1) {
    wall += Math.floor(random() * 4) - 1;
    setWall(wall);
    counts[replayStep(state, wall)] += 1;
    const found = [
      ...differences(local.flock, local.model),
      ...differences(remote.flock, remote.model),
    ];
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

export { runReplay };
