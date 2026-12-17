/**
 * @file The local write clock rule, stated independently of the package.
 *
 * This module never loads `@loro-dev/flock-wasm`. It was written from the
 * probe's observations, and the probe checks every observed clock against
 * `predictWrite`. Entries are handled in the form `exportJson()` gives them:
 * a map from key text to `{ c, d }`, where `c` is the clock text
 * "physicalTime,logicalCounter,peerId" and a tombstone has no `d`.
 */

/** The largest logical counter the package accepted. */
const COUNTER_MAX = 2n ** 63n - 1n;
/** The largest physical time the package accepted in a clock string. */
const TIME_MAX = 2n ** 63n - 1n;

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

module.exports = {
  COUNTER_MAX,
  applyToModel,
  canonical,
  highestClock,
  losesTo,
  parseClock,
  predictWrite,
};
