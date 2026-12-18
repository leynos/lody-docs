/**
 * @file The version summary rules, stated independently of the package.
 *
 * This module never loads `@loro-dev/flock-wasm`. It was written from the
 * rules in the data model, and the probe checks what the package reports
 * against it. A replica is modelled by exactly the state the data model calls
 * sufficient: the winning record of each key, and one running maximum per
 * peer over every record observed.
 *
 * A clock is `{ physicalTime, logicalCounter, peerId }` with plain numbers,
 * as `getEntry()` gives it. A version vector maps a peer id to
 * `{ physicalTime, logicalCounter }`.
 */

/** A bound at and above which the package refuses a baseline number. */
const BASELINE_LIMIT = 2 ** 53;

/** Split exported clock text, "physicalTime,logicalCounter,peerId". */
function parseClock(text) {
  const first = text.indexOf(',');
  const second = text.indexOf(',', first + 1);
  return {
    physicalTime: Number(text.slice(0, first)),
    logicalCounter: Number(text.slice(first + 1, second)),
    peerId: text.slice(second + 1),
  };
}

/** Whether pair `a` is strictly later than pair `b`: time first, then counter. */
function pairExceeds(a, b) {
  return (
    a.physicalTime > b.physicalTime ||
    (a.physicalTime === b.physicalTime && a.logicalCounter > b.logicalCounter)
  );
}

/**
 * Whether clock `a` wins a key over clock `b`: time, then counter, then peer
 * id. Peer ids are compared as JavaScript strings, which is enough for the
 * ASCII peer ids the probe uses.
 */
function supersedes(a, b) {
  if (a.physicalTime !== b.physicalTime || a.logicalCounter !== b.logicalCounter) {
    return pairExceeds(a, b);
  }
  return a.peerId > b.peerId;
}

/** Raise the pair that `maxima` holds for the clock's peer, if the clock is later. */
function raise(maxima, clock) {
  const held = maxima.get(clock.peerId);
  if (held === undefined || pairExceeds(clock, held)) {
    maxima.set(clock.peerId, {
      physicalTime: clock.physicalTime,
      logicalCounter: clock.logicalCounter,
    });
  }
}

/** Turn a map of per-peer pairs into a version vector object. */
function toVector(maxima) {
  return Object.fromEntries(
    [...maxima].sort(([a], [b]) => (a < b ? -1 : 1)).map(([peer, pair]) => [peer, { ...pair }]),
  );
}

/** An empty replica: no winners, and nothing observed. */
function createModel() {
  return { winners: new Map(), observed: new Map() };
}

/**
 * Record that the replica observed a record: one it wrote, or one that
 * arrived in an import or a merge, whether or not it wins its key.
 *
 * @param model a model from `createModel`
 * @param {string} key any stable text for the key
 * @param clock the record's clock
 */
function observe(model, key, clock) {
  raise(model.observed, clock);
  const winner = model.winners.get(key);
  if (winner === undefined || supersedes(clock, winner)) {
    model.winners.set(key, { ...clock });
  }
}

/** `version()`: for each peer, the latest pair among its current winners. */
function version(model) {
  const maxima = new Map();
  for (const clock of model.winners.values()) {
    raise(maxima, clock);
  }
  return toVector(maxima);
}

/** `inclusiveVersion()`: for each peer, the latest pair among all records observed. */
function inclusiveVersion(model) {
  return toVector(model.observed);
}

/** Drop a fraction, towards zero. */
function whole(number) {
  return Math.trunc(number);
}

/** Whether a baseline pair counts: both of its members are finite numbers. */
function counts(pair) {
  return Number.isFinite(pair?.physicalTime) && Number.isFinite(pair?.logicalCounter);
}

/** Whether a number is at or beyond the bound the package accepts in a baseline. */
function beyondLimit(number) {
  return number >= BASELINE_LIMIT;
}

/** Whether the package was seen to refuse a baseline holding this counted pair. */
function refused(pair) {
  return [pair.physicalTime, pair.logicalCounter, -pair.physicalTime].some(beyondLimit);
}

/**
 * The slots of an export baseline: the peers whose pair counts, each with its
 * fraction dropped and a negative counter raised to 0. Throws where the
 * package was seen to refuse the baseline.
 */
function slotsOf(from) {
  const slots = new Map();
  for (const [peer, pair] of Object.entries(from ?? {})) {
    if (!counts(pair)) {
      continue;
    }
    if (refused(pair)) {
      throw new RangeError(`baseline pair for peer ${peer} is outside the accepted range`);
    }
    slots.set(peer, {
      physicalTime: whole(pair.physicalTime),
      logicalCounter: Math.max(0, whole(pair.logicalCounter)),
    });
  }
  return slots;
}

/**
 * The keys `exportJson(from)` selects: every winner when the baseline has no
 * slot, and otherwise each winner whose pair is strictly later than its own
 * peer's slot, a peer with no slot being held to (0, 0).
 *
 * @returns {string[]} the selected keys, sorted
 */
function selectedKeys(model, from) {
  const slots = slotsOf(from);
  const selected = [];
  for (const [key, clock] of model.winners) {
    const slot = slots.get(clock.peerId) ?? { physicalTime: 0, logicalCounter: 0 };
    if (slots.size === 0 || pairExceeds(clock, slot)) {
      selected.push(key);
    }
  }
  return selected.sort();
}

/** JSON text of a vector with its peers sorted, for comparing two vectors. */
function vectorText(vector) {
  const peers = Object.keys(vector).sort();
  return JSON.stringify(
    peers.map((peer) => [peer, vector[peer].physicalTime, vector[peer].logicalCounter]),
  );
}

/** Whether two vectors name the same peers with the same pairs. */
function sameVector(a, b) {
  return vectorText(a) === vectorText(b);
}

export {
  BASELINE_LIMIT,
  createModel,
  inclusiveVersion,
  observe,
  pairExceeds,
  parseClock,
  sameVector,
  selectedKeys,
  supersedes,
  vectorText,
  version,
};
