/**
 * @file Shared helpers for the tests of the local write clock rule: the constants
 * the documents use, a seeded random source, and generators of replicas and
 * writes in the form the rule module takes them.
 */
import { COUNTER_MAX } from '../docs/flock-protocol/probes/local-write-clock/rule.mjs';

/** The base time of the documented worked cases, in milliseconds. */
export const T = 1_700_000_000_000;
/** A time ten years after `T`, as the far-future cases use. */
export const F = T + 315_360_000_000;

const PEERS = ['peer-a', 'peer-r', 'zz-client'];
const TIME_OFFSETS = [-3, -2, -1, 0, 1, 2, 3, F - T];

/**
 * A small seeded generator, so that a failing sample can be reproduced.
 *
 * @param {number} seed
 * @returns {() => number} a function returning numbers in [0, 1)
 */
export function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
  };
}

/**
 * Build a replica's entries from `[key, clockText]` or
 * `[key, clockText, value]` rows. A row without a value is a tombstone.
 *
 * @param {unknown[][]} rows
 * @returns {Record<string, { c: string, d?: unknown }>}
 */
export function entriesOf(rows) {
  /** @type {Record<string, { c: string, d?: unknown }>} */
  const entries = {};
  for (const row of rows) {
    /** @type {{ c: string, d?: unknown }} */
    const record = { c: String(row[1]) };
    if (row.length > 2) {
      record.d = row[2];
    }
    entries[JSON.stringify(row[0])] = record;
  }
  return entries;
}

/**
 * Draw a replica holding up to six entries, written by several peers at
 * times around `T`, some of them tombstones and some far in the future.
 *
 * @param {() => number} random
 * @param {{ allowCounterLimit?: boolean }} [options]
 */
export function randomEntries(random, options = {}) {
  const pick = (/** @type {number} */ count) => Math.floor(random() * count);
  const rows = [];
  const size = pick(7);
  for (let index = 0; index < size; index += 1) {
    const time = T + TIME_OFFSETS[pick(TIME_OFFSETS.length)];
    const atLimit = options.allowCounterLimit === true && random() < 0.1;
    const counter = atLimit ? COUNTER_MAX : BigInt(pick(4));
    /** @type {unknown[]} */
    const row = [[`k${pick(6)}`], `${time},${counter},${PEERS[pick(PEERS.length)]}`];
    if (random() < 0.7) {
      row.push(pick(3));
    }
    rows.push(row);
  }
  return entriesOf(rows);
}

/**
 * Draw one write and the wall clock it runs under. About a third of the
 * writes carry no timestamp, and some timestamps carry a fraction.
 *
 * @param {() => number} random
 * @returns {{ write: { op: string, key: string[], value?: number, now?: number }, wall: number }}
 */
export function randomWrite(random) {
  const pick = (/** @type {number} */ count) => Math.floor(random() * count);
  /** @type {{ op: string, key: string[], value?: number, now?: number }} */
  const write = { op: random() < 0.3 ? 'delete' : 'put', key: [`k${pick(8)}`] };
  if (write.op === 'put') {
    write.value = pick(3);
  }
  if (random() < 0.7) {
    write.now = T + pick(11) - 5 + (random() < 0.2 ? 0.5 : 0);
  }
  return { write, wall: T + pick(11) - 5 };
}
