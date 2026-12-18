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
    setWall(wall);
    const choice = random();
    if (choice < 0.6) {
      const predicted = writeBoth(local, localModel, 'peer-m', randomWrite(3));
      counts[predicted === 'no-op' ? 'localNoOps' : 'localWrites'] += 1;
    } else if (choice < 0.8) {
      const predicted = writeBoth(remote, remoteModel, 'peer-r', randomWrite(40));
      counts[predicted === 'no-op' ? 'remoteNoOps' : 'remoteWrites'] += 1;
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

export { runReplay };
