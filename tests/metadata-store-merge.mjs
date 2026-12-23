/**
 * @file Compute independent expected winners for metadata test cases.
 *
 * The package suite and offline properties share generator, permutations, compare and
 * winners to check per-key order, including peers containing commas.
 * The existing clock rule supplies parseClock for exact integer fields.
 * This module performs no import or generation of reference captures.
 */
import { parseClock } from '../docs/flock-protocol/probes/local-write-clock/rule.mjs';
export function compare(a, b) {
  const left = parseClock(a.c);
  const right = parseClock(b.c);
  if (left.time !== right.time) return left.time < right.time ? -1 : 1;
  if (left.counter !== right.counter) return left.counter < right.counter ? -1 : 1;
  return Buffer.compare(Buffer.from(left.peer), Buffer.from(right.peer));
}
export function winners(updates) {
  const entries = new Map();
  for (const update of updates) {
    for (const [key, entry] of Object.entries(update.entries)) {
      const current = entries.get(key);
      if (!current || compare(entry, current) > 0) entries.set(key, entry);
    }
  }
  return Object.fromEntries(entries);
}

export function* permutations(items) {
  if (!items.length) {
    yield [];
    return;
  }
  for (const item of items) {
    for (const suffix of permutations(items.filter((x) => x !== item))) yield [item, ...suffix];
  }
}

export function generator(seed) {
  let state = seed;
  return (limit) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor((state * limit) / 4294967296);
  };
}
