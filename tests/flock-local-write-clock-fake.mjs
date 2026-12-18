/**
 * @file A stand-in replica for testing the probe's own code without the package.
 *
 * The stand-in offers the few public calls the harness and the replay make,
 * and allocates clocks by the rule module. It can also be built with a fault,
 * so that a test can show the probe reports a replica that departs from the
 * rule. It says nothing about what `@loro-dev/flock-wasm` does.
 */
import {
  highestClock,
  losesTo,
  parseClock,
  predictWrite,
} from '../docs/flock-protocol/probes/local-write-clock/rule.mjs';

/** A generated-looking peer id that no stand-in replica is opened with. */
export const FOREIGN_PEER = 'f'.repeat(64);

/**
 * The clock text a stand-in stores for a write the rule would store.
 *
 * @param {string} fault
 * @param {string} predicted
 */
function storedClock(fault, predicted) {
  const clock = parseClock(predicted);
  if (fault === 'skips-a-counter') {
    return `${clock.time},${clock.counter + 1n},${clock.peer}`;
  }
  if (fault === 'writes-another-peer') {
    return `${clock.time},${clock.counter},${FOREIGN_PEER}`;
  }
  return predicted;
}

/**
 * Build a stand-in replica class.
 *
 * @param {'none' | 'skips-a-counter' | 'throws-after-storing' | 'accepts-any-timestamp' | 'wrong-timestamp-error' | 'writes-another-peer' | 'spoils-a-refused-delete'} [fault]
 *   how the stand-in departs from the rule: it stores a counter one too high;
 *   it stores the right clock and then throws; it treats a timestamp that is
 *   not finite as time 0; it refuses such a timestamp with a `RangeError`; it
 *   stores the clock under another generated peer id; or, when it refuses a
 *   delete, it first removes the value and keeps the clock
 */
export function createFakeFlock(fault = 'none') {
  return class FakeFlock {
    /** @param {string} peer */
    constructor(peer) {
      this.peer = peer;
      /** @type {Record<string, { c: string, d?: unknown }>} */
      this.entries = {};
    }

    /**
     * Reopen a saved replica.
     *
     * @param {Uint8Array} bytes
     * @param {string} peer
     */
    static fromFile(bytes, peer) {
      const flock = new FakeFlock(peer);
      flock.entries = JSON.parse(new TextDecoder().decode(bytes));
      return flock;
    }

    peerId() {
      return this.peer;
    }

    exportJson() {
      return { version: 0, entries: structuredClone(this.entries) };
    }

    exportFile() {
      return new TextEncoder().encode(JSON.stringify(this.entries));
    }

    /** @param {{ entries: Record<string, { c: string, d?: unknown }> }} bundle */
    importJson(bundle) {
      for (const [key, record] of Object.entries(bundle.entries)) {
        const held = this.entries[key];
        if (held === undefined || losesTo(held, record)) {
          this.entries[key] = structuredClone(record);
        }
      }
    }

    /** @param {unknown[]} key */
    getEntry(key) {
      const record = this.entries[JSON.stringify(key)];
      if (record === undefined) {
        return undefined;
      }
      const clock = parseClock(record.c);
      return {
        data: record.d,
        clock: {
          physicalTime: Number(clock.time),
          logicalCounter: Number(clock.counter),
          peerId: clock.peer,
        },
      };
    }

    getMaxPhysicalTime() {
      return Number(highestClock(this.entries).time);
    }

    /**
     * @param {unknown[]} key
     * @param {unknown} value
     * @param {number} [now]
     */
    put(key, value, now) {
      this.#write({ op: 'put', key, value, now });
    }

    /**
     * @param {unknown[]} key
     * @param {number} [now]
     */
    delete(key, now) {
      this.#write({ op: 'delete', key, now });
    }

    /**
     * The timestamp a write offers the rule, after the stand-in's own check
     * of a timestamp that is not finite.
     *
     * @param {number | undefined} now
     */
    #timestamp(now) {
      if (now === undefined || Number.isFinite(now)) {
        return now;
      }
      if (fault === 'accepts-any-timestamp') {
        return 0;
      }
      if (fault === 'wrong-timestamp-error') {
        throw new RangeError('the timestamp is not a finite number');
      }
      throw new TypeError('the timestamp is not a finite number');
    }

    /** @param {{ op: string, key: unknown[], value?: unknown, now?: number }} write */
    #write(write) {
      const now = this.#timestamp(write.now);
      const wallTime = now === undefined ? Date.now() : 0;
      const predicted = predictWrite(this.entries, { ...write, now }, wallTime, this.peer);
      if (predicted === 'rejected') {
        this.#refuse(write);
      }
      if (predicted !== 'no-op') {
        this.#store(write, storedClock(fault, predicted));
      }
    }

    /**
     * Refuse a write at the counter limit.
     *
     * @param {{ op: string, key: unknown[] }} write
     */
    #refuse(write) {
      if (fault === 'spoils-a-refused-delete') {
        this.#spoil(write);
      }
      throw new Error('the counter cannot rise any further');
    }

    /**
     * Remove the value a refused delete names, keeping its clock.
     *
     * @param {{ op: string, key: unknown[] }} write
     */
    #spoil(write) {
      const record = this.entries[JSON.stringify(write.key)];
      if (write.op === 'delete' && record !== undefined) {
        delete record.d;
      }
    }

    /**
     * @param {{ op: string, key: unknown[], value?: unknown }} write
     * @param {string} clock
     */
    #store(write, clock) {
      /** @type {{ c: string, d?: unknown }} */
      const record = { c: clock };
      if (write.op !== 'delete') {
        record.d = write.value;
      }
      this.entries[JSON.stringify(write.key)] = record;
      if (fault === 'throws-after-storing') {
        throw new Error('stored the entry, then threw');
      }
    }
  };
}
