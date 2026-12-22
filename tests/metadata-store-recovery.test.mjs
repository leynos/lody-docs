/**
 * @file Exercise the synthetic recovery and observer helpers directly.
 *
 * These are offline unit tests. The package integration tests run through
 * metadata-store-integration.test.mjs with a separate scratch installation.
 * Run with node --test. A recording reader exposes the sequence of imports.
 * Bounded enumeration covers every progress combination in a small domain.
 *
 * These node:test cases exercise restart and revalidate from recovery.mjs,
 * statusOf from replay.mjs, observe from observer.mjs and server from
 * wire.mjs. They check recovery decisions and export no API.
 */
import { recoveredAll } from '../docs/flock-protocol/probes/metadata-store/views.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import {
  revalidate,
  restart,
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
  assert.ok(recoveredAll(simulation, results.meta.writer), 'All restart boundaries must recover');
  for (const field of ['query', 'record', 'scan', 'recovered']) {
    const damaged = structuredClone(simulation);
    damaged.restarts[1][field] = {};
    assert.equal(
      recoveredAll(damaged, results.meta.writer),
      false,
      `Reject stale ${field} even with correct raw data`,
    );
  }
  simulation.restarts[0].raw = {};
  assert.equal(
    recoveredAll(simulation, results.meta.writer),
    false,
    'Missing winners invalidate recovery',
  );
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

class FakeRepo {
  static async create() {
    return new FakeRepo();
  }
  state = {};
  listen = (_event) => {};
  watch(callback) {
    this.listen = callback;
  }
  getMeta() {
    return {
      importJson: (data) => Object.assign(this.state, data),
      exportJson: () => ({ entries: { ...this.state } }),
      commit: () => {},
    };
  }
  async getDocMeta(id) {
    return this.state[id];
  }
  async upsertDocMeta(docId, patch) {
    this.listen({ by: 'local', docId, patch });
  }
  async restoreDoc() {
    throw new Error('an unguarded restore escaped');
  }
  async destroy() {}
}

test('observer allows incoming data and catches local and outbound controls', async () => {
  const original = globalThis.fetch;
  const restored = { 'machine-deleted': { deleted: true } };
  const remote = { 'session-a': { meta: { title: 'incoming' } } };
  const result = await observe(restored, remote, async () => ({ LoroRepo: FakeRepo }));
  assert.equal(globalThis.fetch, original, 'Restore fetch after successful observation');
  assert.deepEqual(result.calls, ['restoreDoc'], 'Intercept the positive restore');
  assert.deepEqual(result.attempted, [], 'Do not restore on either read');
  assert.deepEqual(
    result.traffic.map((t) => t.status),
    [200, 200, 403, 403, 403, 403],
    'Deny all synthetic outbound controls',
  );
  assert.deepEqual(
    result.events.map((e) => e.stage),
    ['local-control'],
    'Local event must reach the shared listener',
  );
  for (const view of result.views)
    assert.equal(view.session.meta.title, 'incoming', 'Allow remote hydration');
});

test('all seven authoring hooks reject calls and restore their descriptors', async () => {
  const repoMethods = ['upsertDocMeta', 'deleteDoc', 'restoreDoc', 'joinMetaRoom', 'openFlockDoc'];
  const cacheMethods = ['put', 'delete'];
  class Cache {
    put() {}
    delete() {}
  }
  let created = 0;
  class Measured extends FakeRepo {
    static async create() {
      const repo = new Measured();
      if (++created === 2) {
        for (const method of repoMethods)
          assert.throws(() => repo[method](), /mutation denied/, `Guard repository ${method}`);
        for (const method of cacheMethods)
          assert.throws(() => repo.getMeta()[method](), /mutation denied/, `Guard cache ${method}`);
      }
      return repo;
    }
    getMeta() {
      return Object.assign(new Cache(), super.getMeta());
    }
    deleteDoc() {}
    joinMetaRoom() {}
    openFlockDoc() {}
  }
  const descriptors = () =>
    [Measured, Cache].map((c) => Object.getOwnPropertyDescriptors(c.prototype));
  const original = descriptors();
  const result = await observe({}, {}, async () => ({ LoroRepo: Measured }));
  assert.deepEqual(
    result.attempted,
    [...repoMethods, ...cacheMethods],
    'Record every denied call in order',
  );
  assert.deepEqual(
    descriptors(),
    original,
    'Restore all original descriptors including inherited methods',
  );
});

test('reject an unknown bundle version even with valid framing', () => {
  const body = Buffer.from(JSON.stringify({ version: 1, entries: {} }));
  const size = Buffer.alloc(4);
  size.writeUInt32BE(body.length);
  assert.throws(
    () => decode(Buffer.concat([size, body]).toString('base64')),
    /unsupported version/,
    'Unknown versions must not pass as empty',
  );
});

test('importing either probe leaves execution and reporting to the caller', async () => {
  const before = process.exitCode;
  const store = await import('../docs/flock-protocol/probes/metadata-store.mjs');
  const transport = await import('../docs/flock-protocol/probes/metadata-transport.mjs');
  assert.equal(process.exitCode, before, 'An import must not run a probe');
  for (const { run } of [store, transport]) {
    const errors = [];
    const failure = new Error('injected inspection failure');
    const status = await run({
      inspect() {
        throw failure;
      },
      io: { error: (e) => errors.push(e), log: assert.fail },
    });
    assert.equal(status, 2, 'The caller receives the report status');
    assert.deepEqual(errors, [failure], 'Only injected inspection runs');
  }
});

test('each scripted transport restores fetch on success and failure', async () => {
  const { withServer } = await import('../docs/flock-protocol/probes/metadata-transport.mjs');
  const original = globalThis.fetch;
  await withServer(async (script) => {
    assert.equal(globalThis.fetch, script.handle, 'The caller installs the supplied transport');
  });
  assert.equal(globalThis.fetch, original, 'Restore after a successful script');
  await assert.rejects(
    withServer(async () => {
      throw new Error('scenario failed');
    }),
    /scenario failed/,
  );
  assert.equal(globalThis.fetch, original, 'Restore after a rejected script');
});

test('replay creates the control from the supplied package loader', async () => {
  const { replay } = await import('../docs/flock-protocol/probes/metadata-store/replay.mjs');
  const loader = async () => ({
    LoroRepo: {
      create: async () => {
        throw new Error('control creation');
      },
    },
  });
  await assert.rejects(replay(results.meta.traffic, loader), /control creation/);
});
