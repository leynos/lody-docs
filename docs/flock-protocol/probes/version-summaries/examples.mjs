/**
 * @file The worked examples of the data model's version summaries section, as
 * data, and the code that plays them against a Flock implementation.
 *
 * Each step names a replica, an action, and the two vectors the data model
 * documents after it. A vector is abbreviated as `{ peer: [physicalTime,
 * logicalCounter] }`. A step may also give the documented `winner` of one key
 * afterwards: its clock text, and its value unless it is a tombstone. This
 * module does not load the package: `playExample` takes the `Flock` class to
 * drive.
 */
import {
  createModel,
  inclusiveVersion,
  observe,
  parseClock,
  sameVector,
  version,
} from './rule.mjs';

const K = ['k'];

/** The examples, in the order the results list them. */
const EXAMPLES = [
  {
    id: 'EMPTY',
    title: 'A new replica, then its first write',
    steps: [
      { replica: 'A', op: 'create', version: {}, inclusive: {} },
      {
        replica: 'A',
        op: 'put',
        key: ['k1'],
        value: 'x',
        now: 100,
        version: { A: [100, 0] },
        inclusive: { A: [100, 0] },
        winner: { key: ['k1'], clock: '100,0,A', value: 'x' },
      },
    ],
  },
  {
    id: 'OVERWRITE-THEN-DELETE',
    title: 'Table 1 of the data model: an overwrite, then a delete, across three peers',
    steps: [
      {
        replica: 'A',
        op: 'put',
        key: K,
        value: 'a1',
        now: 100,
        version: { A: [100, 0] },
        inclusive: { A: [100, 0] },
        winner: { key: K, clock: '100,0,A', value: 'a1' },
      },
      {
        replica: 'A',
        op: 'put',
        key: K,
        value: 'a2',
        now: 100,
        version: { A: [100, 1] },
        inclusive: { A: [100, 1] },
        winner: { key: K, clock: '100,1,A', value: 'a2' },
      },
      {
        replica: 'B',
        op: 'import',
        from: ['A'],
        version: { A: [100, 1] },
        inclusive: { A: [100, 1] },
        winner: { key: K, clock: '100,1,A', value: 'a2' },
      },
      {
        replica: 'B',
        op: 'put',
        key: K,
        value: 'b1',
        now: 101,
        version: { B: [101, 0] },
        inclusive: { A: [100, 1], B: [101, 0] },
        winner: { key: K, clock: '101,0,B', value: 'b1' },
      },
      {
        replica: 'C',
        op: 'import',
        from: ['A', 'B'],
        version: { B: [101, 0] },
        inclusive: { A: [100, 1], B: [101, 0] },
        winner: { key: K, clock: '101,0,B', value: 'b1' },
      },
      {
        replica: 'C',
        op: 'delete',
        key: K,
        now: 102,
        version: { C: [102, 0] },
        inclusive: { A: [100, 1], B: [101, 0], C: [102, 0] },
        winner: { key: K, clock: '102,0,C' },
      },
      {
        replica: 'A',
        op: 'import',
        from: ['C'],
        version: { C: [102, 0] },
        inclusive: { A: [100, 1], C: [102, 0] },
        winner: { key: K, clock: '102,0,C' },
      },
      {
        replica: 'R',
        op: 'construct',
        from: 'C',
        version: { C: [102, 0] },
        inclusive: { C: [102, 0] },
        winner: { key: K, clock: '102,0,C' },
      },
    ],
  },
  {
    id: 'FALLING-PAIR',
    title: "A peer's pair falls in version() when its latest winner is overwritten",
    steps: [
      {
        replica: 'X',
        peer: 'A',
        op: 'put',
        key: ['k1'],
        value: 1,
        now: 100,
        version: { A: [100, 0] },
        inclusive: { A: [100, 0] },
        winner: { key: ['k1'], clock: '100,0,A', value: 1 },
      },
      {
        replica: 'X',
        op: 'put',
        key: ['k2'],
        value: 2,
        now: 200,
        version: { A: [200, 0] },
        inclusive: { A: [200, 0] },
        winner: { key: ['k2'], clock: '200,0,A', value: 2 },
      },
      {
        replica: 'X',
        peer: 'B',
        op: 'put',
        key: ['k2'],
        value: 3,
        now: 300,
        version: { A: [100, 0], B: [300, 0] },
        inclusive: { A: [200, 0], B: [300, 0] },
        winner: { key: ['k2'], clock: '300,0,B', value: 3 },
      },
    ],
  },
];

/** Expand an abbreviated vector, `{ peer: [time, counter] }`. */
function expand(short) {
  return Object.fromEntries(
    Object.entries(short).map(([peer, [physicalTime, logicalCounter]]) => [
      peer,
      { physicalTime, logicalCounter },
    ]),
  );
}

/**
 * What the implementation holds for a key. The two reads are recorded
 * separately, so that an entry with data whose `get()` is `undefined` cannot
 * pass for a tombstone: `entryHasData` is whether `getEntry()` gave data, and
 * `getReturnsUndefined` is whether `get()` gave `undefined`. `value` is what
 * `get()` returned, when it returned something.
 */
function winnerOf(flock, key) {
  const entry = flock.getEntry(key);
  if (entry === undefined) {
    return { key, missing: true };
  }
  const { physicalTime, logicalCounter, peerId } = entry.clock;
  const value = flock.get(key);
  const reported = {
    key,
    clock: `${physicalTime},${logicalCounter},${peerId}`,
    entryHasData: entry.data !== undefined,
    getReturnsUndefined: value === undefined,
  };
  return value === undefined ? reported : { ...reported, value };
}

/**
 * Whether the reported winner is the documented one. A documented tombstone
 * needs an entry with no data and an undefined `get()`; a documented value
 * needs an entry with data and that value from `get()`.
 */
function winnerAgrees(documented, reported) {
  if (documented === undefined) {
    return true;
  }
  const tombstone = !('value' in documented);
  return (
    reported.clock === documented.clock &&
    reported.entryHasData === !tombstone &&
    reported.getReturnsUndefined === tombstone &&
    JSON.stringify(reported.value) === JSON.stringify(documented.value)
  );
}

/** Tell the model about every record of a JSON bundle. */
function observeBundle(model, bundle) {
  for (const [key, record] of Object.entries(bundle.entries)) {
    observe(model, key, parseClock(record.c));
  }
}

/** Make a local write, and tell the model about the record it stored, if any. */
function write(flock, model, step) {
  const before = JSON.stringify(flock.getEntry(step.key));
  if (step.op === 'delete') {
    flock.delete(step.key, step.now);
  } else {
    flock.put(step.key, step.value, step.now);
  }
  const entry = flock.getEntry(step.key);
  if (JSON.stringify(entry) !== before) {
    observe(model, JSON.stringify(step.key), entry.clock);
  }
}

/** Perform one step on the replicas, creating the step's replica if needed. */
function perform(Flock, replicas, step) {
  if (step.op === 'construct') {
    const bundle = replicas.get(step.from).flock.exportJson();
    const model = createModel();
    observeBundle(model, bundle);
    replicas.set(step.replica, { flock: Flock.fromJson(bundle, step.replica), model });
    return;
  }
  if (!replicas.has(step.replica)) {
    const peer = step.peer ?? step.replica;
    replicas.set(step.replica, { flock: new Flock(peer), model: createModel() });
  } else if (step.peer !== undefined) {
    replicas.get(step.replica).flock.setPeerId(step.peer);
  }
  const { flock, model } = replicas.get(step.replica);
  if (step.op === 'import') {
    for (const source of step.from) {
      const bundle = replicas.get(source).flock.exportJson();
      observeBundle(model, bundle);
      flock.importJson(bundle);
    }
  } else if (step.op === 'put' || step.op === 'delete') {
    write(flock, model, step);
  }
}

/**
 * Play one example and record, after each step, the vectors the
 * implementation reported, the vectors the rule module computed, and whether
 * both equal the documented vectors. Where the step documents the winner of
 * a key, the winner the implementation holds is recorded and compared too.
 *
 * @param Flock the class to drive: the package's, or a stand-in
 * @param example one of `EXAMPLES`
 */
function playExample(Flock, example) {
  const replicas = new Map();
  const steps = example.steps.map((step) => {
    perform(Flock, replicas, step);
    const { flock, model } = replicas.get(step.replica);
    const documented = { version: expand(step.version), inclusive: expand(step.inclusive) };
    const reported = { version: flock.version(), inclusive: flock.inclusiveVersion() };
    const computed = { version: version(model), inclusive: inclusiveVersion(model) };
    if (step.winner !== undefined) {
      documented.winner = step.winner;
      reported.winner = winnerOf(flock, step.winner.key);
    }
    const agrees =
      sameVector(reported.version, documented.version) &&
      sameVector(reported.inclusive, documented.inclusive) &&
      sameVector(computed.version, documented.version) &&
      sameVector(computed.inclusive, documented.inclusive) &&
      winnerAgrees(step.winner, reported.winner);
    const { version: _version, inclusive: _inclusive, winner: _winner, ...action } = step;
    return { ...action, documented, reported, computed, agrees };
  });
  return { id: example.id, title: example.title, steps };
}

export { EXAMPLES, expand, playExample };
