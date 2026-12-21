/**
 * @file Exercise the synthetic recovery and observer helpers directly.
 *
 * Run with node --test. A recording reader exposes the sequence of imports.
 * Bounded enumeration covers every progress combination in a small domain.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import {
  revalidate,
  restart,
  recoveredAll,
  distinctions,
} from '../docs/flock-protocol/probes/metadata-store/recovery.mjs';
import { decode, statusOf } from '../docs/flock-protocol/probes/metadata-store/replay.mjs';
import { observe } from '../docs/flock-protocol/probes/metadata-store/observer.mjs';
import { server } from '../docs/flock-protocol/probes/metadata-store/wire.mjs';

const { results } = JSON.parse(
  readFileSync(
    new URL('../docs/flock-protocol/probes/results-metadata-transport.json', import.meta.url),
    'utf8',
  ),
);

/** @returns {Generator<Record<string, number>>} */
function* positions(keys, values) {
  if (!keys.length) {
    yield {};
    return;
  }
  const [first, ...rest] = keys;
  for (const suffix of positions(rest, values)) {
    for (const value of values) yield { ...suffix, [first]: value };
  }
}

test('completion requires one fully covered cutoff and a recoverable cursor', () => {
  for (const p of positions(['durable', 'applied', 'projected', 'end', 'cursor'], [0, 1, 2, 3])) {
    const { durable, applied, projected, end, cursor } = p;
    const covered = durable === end && applied === end && projected === end;
    const state = statusOf({ durable, applied, projected, end, cursor }, 'online');
    const label = JSON.stringify(p);
    assert.equal(
      state === 'complete',
      covered && cursor <= durable,
      `All layers must cover ${label}`,
    );
    assert.equal(
      state === 'blocked',
      cursor > durable,
      `Only an unsafe cursor blocks online replay for ${label}`,
    );
  }
});

test('revalidation rejects every changed stream, discontinuity or stale response', () => {
  for (const p of positions(['cursor', 'end', 'from', 'next'], [0, 1, 2])) {
    const { cursor, end, from, next } = p;
    const position = { stream: 'a', cursor, end };
    const reply = { stream: 'a', from, next, upToDate: true };
    const expected = from === cursor && next === end && cursor === end;
    assert.equal(
      revalidate(position, reply) === 'online',
      expected,
      'Only a current continuous response can resume',
    );
    assert.equal(
      revalidate(position, { ...reply, stream: 'b' }),
      'blocked',
      'Reject cross-stream replies',
    );
    assert.notEqual(
      revalidate(position, { ...reply, upToDate: false }),
      'online',
      'Unconfirmed freshness must prevent completion',
    );
  }
});

function reader(log) {
  const imports = [];
  const flock = { importJson: (item) => imports.push(item), exportJson: () => imports.slice() };
  return async () => ({
    getMeta: () => flock,
    getDocMeta: () => imports.at(-1),
    observeDocs: () => ({ snapshot: imports.slice(), unsubscribe: () => log.push('unsubscribe') }),
    destroy: () => log.push('destroy'),
  });
}

test('restart loads the available prefix and then resumes even across duplicates', async () => {
  const records = ['a', 'b', 'c'].map((update, start) => ({ update, start, bytes: 1 }));
  for (const stored of [0, 1, 2, 3]) {
    for (let cursor = 0; cursor <= stored; cursor++) {
      const log = [];
      const input = { stored, durable: stored, cursor, end: 3, worker: 1 };
      const r = await restart(reader(log), input, records);
      assert.deepEqual(r.recovered, ['a', 'b', 'c'].slice(0, stored), 'Restore only durable input');
      assert.deepEqual(
        r.scan,
        [...r.recovered, ...['a', 'b', 'c'].slice(cursor)],
        'Replay duplicates from the checkpoint',
      );
      assert.deepEqual(
        log,
        ['unsubscribe', 'destroy'],
        'Release snapshot subscription and replacement',
      );
    }
  }
  const log = [];
  await assert.rejects(
    restart(reader(log), { stored: 1, durable: 2 }, records),
    /inconsistent/,
    'Reject a cursor without its stored prefix',
  );
  assert.deepEqual(log, ['destroy'], 'Release even an invalid replica');
});

test('evidence checks reject damaged restart and null controls', () => {
  const { simulation, nullable } = structuredClone(results);
  assert.ok(recoveredAll(simulation), 'All restart boundaries must recover');
  simulation.restarts[0].raw = {};
  assert.equal(recoveredAll(simulation), false, 'Missing winners invalidate recovery');
  assert.ok(distinctions(nullable, decode), 'Original update must discriminate clear and null');
  delete nullable.bootstrap.entries['["m","session-a","kept"]'];
  assert.equal(distinctions(nullable, decode), false, 'Missing snapshot null fails comparison');
});

test('stand-in retains the first snapshot and serves only its tail', async () => {
  const s = server();
  const url = 'https://test.invalid/w:meta';
  await s.handle(url, { method: 'POST', body: 'abc' });
  await s.handle(`${url}/snapshot/3`, { method: 'PUT', body: 'snap' });
  await s.handle(url, { method: 'POST', body: 'def' });
  await s.handle(`${url}/snapshot/6`, { method: 'PUT', body: 'later' });
  const reply = await s.handle(`${url}/bootstrap`, {});
  assert.equal(
    Number(reply.headers.get('stream-snapshot-offset')),
    3,
    'First snapshot fixes the prefix',
  );
  const text = await reply.text();
  assert.match(text, /snap[\s\S]*def/, 'Return snapshot and later bytes in order');
  assert.doesNotMatch(text, /abc\r\n--abc|later/, 'Exclude covered data and replacement snapshot');
});

test('observer restores interception even when initialization fails', async () => {
  const original = globalThis.fetch;
  class Broken {
    static async create() {
      throw new Error('injected failure');
    }
    restoreDoc() {
      return 'original';
    }
  }
  await assert.rejects(
    observe({}, {}, async () => ({ LoroRepo: Broken })),
    /injected failure/,
    'Surface the initialization error',
  );
  assert.equal(globalThis.fetch, original, 'Restore fetch on failure');
  assert.equal(new Broken().restoreDoc(), 'original', 'Restore guarded methods on failure');
});

test('a direct Flock write during measured initialization trips the guard', async () => {
  class Cache {
    put() {
      return 'original';
    }
  }
  let created = 0;
  class WritesAtStartup {
    static async create() {
      const repo = new WritesAtStartup();
      if (++created === 2) repo.getMeta().put();
      return repo;
    }
    getMeta() {
      return new Cache();
    }
    async destroy() {}
  }
  await assert.rejects(
    observe({}, {}, async () => ({ LoroRepo: WritesAtStartup })),
    /mutation denied/,
    'A startup write must not escape before watch attaches',
  );
  assert.equal(new Cache().put(), 'original', 'Restore Flock methods after failed startup');
});
