/**
 * @file A stand-in for the `Flock` class, for testing the version summaries
 * probe without the package. It implements only the calls the probe makes. It
 * follows the rules the documents state: last writer wins by clock, a local
 * write takes its clock from the replica's highest stored clock, and the two
 * summaries and the export selection come from the probe's rule module. It
 * can be given a fault, so that the tests can show the probe notices one.
 *
 * This shows nothing about the package; only a probe run can.
 */
import {
  createModel,
  inclusiveVersion,
  observe,
  pairExceeds,
  parseClock,
  selectedKeys,
  supersedes,
  version,
} from '../docs/flock-protocol/probes/version-summaries/rule.mjs';

/**
 * The faults a stand-in can be given.
 *
 * - `forgets-losers`: an imported record that loses its key is not counted
 *   by `inclusiveVersion()`.
 * - `counts-overwritten`: `version()` also counts overwritten records.
 * - `exports-equal`: `exportJson(from)` also selects a winner whose pair
 *   equals its peer's slot.
 * - `keeps-deleted-data`: after a `delete`, `getEntry()` still gives the old
 *   data, although `get()` returns `undefined`.
 *
 * @typedef {'forgets-losers' | 'counts-overwritten' | 'exports-equal' | 'keeps-deleted-data'} Fault
 */

/** Clock text as `exportJson()` gives it. */
function clockText(clock) {
  return `${clock.physicalTime},${clock.logicalCounter},${clock.peerId}`;
}

/** Whether a winner's pair equals the slot a baseline holds for its peer. */
function equalsSlot(clock, slot) {
  return slot !== undefined && !pairExceeds(clock, slot) && !pairExceeds(slot, clock);
}

/**
 * Build a stand-in `Flock` class.
 *
 * @param {Fault} [fault] the fault to give it, if any
 */
export function createFakeFlock(fault) {
  return class FakeFlock {
    /** @param {string} peer */
    constructor(peer) {
      this.peer = peer;
      this.model = createModel();
      /** @type {Map<string, unknown>} the data of each key that holds a value */
      this.data = new Map();
      /** @type {Map<string, unknown>} data wrongly kept for deleted keys, under a fault */
      this.ghosts = new Map();
    }

    /**
     * @param {{ entries: Record<string, { c: string, d?: unknown }> }} bundle
     * @param {string} peer
     */
    static fromJson(bundle, peer) {
      const flock = new FakeFlock(peer);
      flock.importJson(bundle);
      return flock;
    }

    /** @param {string} peer */
    setPeerId(peer) {
      this.peer = peer;
    }

    /** @param {unknown[]} key */
    getEntry(key) {
      const text = JSON.stringify(key);
      const clock = this.model.winners.get(text);
      if (clock === undefined) {
        return undefined;
      }
      const held = this.data.has(text) ? this.data : this.ghosts;
      return held.has(text)
        ? { data: held.get(text), clock: { ...clock } }
        : { clock: { ...clock } };
    }

    /** @param {unknown[]} key */
    get(key) {
      return this.data.get(JSON.stringify(key));
    }

    /** The clock the next local write receives, offered at `now`. */
    nextClock(now) {
      let high = { physicalTime: 0, logicalCounter: 0 };
      for (const clock of this.model.winners.values()) {
        if (pairExceeds(clock, high)) {
          high = clock;
        }
      }
      const offered = Math.max(0, Math.trunc(now));
      return offered > high.physicalTime
        ? { physicalTime: offered, logicalCounter: 0, peerId: this.peer }
        : {
            physicalTime: high.physicalTime,
            logicalCounter: high.logicalCounter + 1,
            peerId: this.peer,
          };
    }

    /**
     * @param {unknown[]} key
     * @param {unknown} value
     * @param {number} now
     */
    put(key, value, now) {
      const text = JSON.stringify(key);
      if (this.data.has(text) && JSON.stringify(this.data.get(text)) === JSON.stringify(value)) {
        return;
      }
      observe(this.model, text, this.nextClock(now));
      this.data.set(text, value);
      this.ghosts.delete(text);
    }

    /**
     * @param {unknown[]} key
     * @param {number} now
     */
    delete(key, now) {
      const text = JSON.stringify(key);
      if (!this.data.has(text)) {
        return;
      }
      observe(this.model, text, this.nextClock(now));
      if (fault === 'keeps-deleted-data') {
        this.ghosts.set(text, this.data.get(text));
      }
      this.data.delete(text);
    }

    /** @param {Record<string, { physicalTime: number, logicalCounter: number }>} [from] */
    exportJson(from) {
      const keys = new Set(selectedKeys(this.model, from));
      if (fault === 'exports-equal') {
        for (const [key, clock] of this.model.winners) {
          if (equalsSlot(clock, from?.[clock.peerId])) {
            keys.add(key);
          }
        }
      }
      /** @type {Record<string, { c: string, d?: unknown }>} */
      const entries = {};
      for (const key of [...keys].sort()) {
        const clock = this.model.winners.get(key);
        entries[key] = this.data.has(key)
          ? { c: clockText(clock), d: this.data.get(key) }
          : { c: clockText(clock) };
      }
      return { version: 0, entries };
    }

    /** @param {{ entries: Record<string, { c: string, d?: unknown }> }} bundle */
    importJson(bundle) {
      for (const [key, record] of Object.entries(bundle.entries)) {
        const clock = parseClock(record.c);
        const held = this.model.winners.get(key);
        const wins = held === undefined || supersedes(clock, held);
        if (!wins && fault === 'forgets-losers') {
          continue;
        }
        observe(this.model, key, clock);
        if (!wins) {
          continue;
        }
        if ('d' in record) {
          this.data.set(key, record.d);
        } else {
          this.data.delete(key);
        }
      }
    }

    /** @param {FakeFlock} other */
    merge(other) {
      this.importJson(other.exportJson());
    }

    version() {
      return fault === 'counts-overwritten' ? inclusiveVersion(this.model) : version(this.model);
    }

    inclusiveVersion() {
      return inclusiveVersion(this.model);
    }
  };
}
