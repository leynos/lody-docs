/**
 * @file Exercise the replay driver without package dependencies or captures.
 *
 * Run with node --test. The fake applies only these ordered title updates.
 * The transport entry point still uses the in-memory server, observer,
 * recovery policy and report checks. This file exports no reference data.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { run } from '../docs/flock-protocol/probes/metadata-transport.mjs';
import { run as store } from '../docs/flock-protocol/probes/metadata-store.mjs';
import { replay } from '../docs/flock-protocol/probes/metadata-store/replay.mjs';
import { forbidden, guard } from '../docs/flock-protocol/probes/metadata-store/guard.mjs';
import { until } from '../docs/flock-protocol/probes/metadata-store/wire.mjs';

const id = 'session-a';
const field = (name) => JSON.stringify(['m', id, name]);
const membership = JSON.stringify(['e', id]);
const update = (entries) => ({ version: 0, entries });
const titles = ['start', 'middle', 'end'].map((d, i) =>
  update({
    [membership]: { c: '1,0,a', d: true },
    [field('title')]: { c: `${i + 2},0,a`, d },
  }),
);

function frame(value) {
  const payload = Buffer.from(JSON.stringify(value));
  const prefix = Buffer.alloc(4);
  prefix.writeUInt32BE(payload.length);
  return Buffer.concat([prefix, payload]);
}

class Cache {
  entries = {};
  setPeerId(peer) {
    this.peer = peer;
  }
  commit() {
    return this.exportJson();
  }
  importJson(raw) {
    Object.assign(this.entries, raw.entries);
  }
  exportJson() {
    return update(structuredClone(this.entries));
  }
  version() {
    return {};
  }
  inclusiveVersion() {
    return {};
  }
}

const deletedKey = JSON.stringify(['e', 'machine-deleted']);
const deletedRecord = { meta: { name: 'old' }, deleted: true };

class Replica {
  static create() {
    return new Replica();
  }
  cache = new Cache();
  getMeta() {
    return this.cache;
  }
  watch(listener) {
    this.listener = listener;
  }
  getDocMeta(key) {
    if (key === 'machine-deleted' && this.cache.entries[deletedKey]?.d === false)
      return deletedRecord;
    if (key !== id || !this.cache.entries[membership]) return undefined;
    return { deleted: false, meta: { title: this.cache.entries[field('title')].d } };
  }
  observeDocs() {
    const record = this.getDocMeta(id);
    return { snapshot: record ? [{ docId: id, ...record }] : [], unsubscribe() {} };
  }
  upsertDocMeta(key, patch) {
    this.cache.importJson(update({ [field(Object.keys(patch)[0])]: { c: '5,0,b', d: true } }));
    this.listener?.({ by: 'local', key });
  }
  destroy() {
    this.cache = new Cache();
  }
}

const loader = async () => ({ LoroRepo: Replica });

test('three synthetic frames drive interruption, replacement and rescan', async () => {
  const traffic = titles.map((value) => ({
    method: 'POST',
    body: frame(value).toString('base64'),
  }));
  const { steps, restarts } = await replay(traffic, loader);
  const cycle = [
    'store contiguous bytes then interrupt before import',
    'import before scan',
    'publish before checkpoint',
    'checkpoint',
  ];
  assert.deepEqual(
    steps.map((s) => s.action),
    [
      'interrupt before storing',
      ...cycle,
      ...cycle,
      ...cycle,
      'disconnect',
      'scripted reconnect',
      'scripted reconnect',
      'scripted reconnect',
      'scripted 410 without covering snapshot',
      'replacement with cursor only',
      'last item alone despite high vector',
      'recover complete log including duplicate',
      'observe snapshot with subscription',
      'replacement with durable bytes',
      'replay and rescan',
      'switch to unsupported protection',
    ],
    'Every interruption and both replacements must be observable',
  );
  assert.deepEqual(
    steps.map((s) => s.status),
    [
      ...Array(11).fill('partial'),
      'complete',
      'complete',
      'stale',
      'stale',
      'blocked',
      'complete',
      'blocked',
      'blocked',
      'partial',
      'partial',
      'complete',
      'partial',
      'complete',
      'unsupported',
    ],
    'Only a covered and projected prefix can become complete',
  );
  assert.equal(restarts.length, 13, 'Restart at every boundary');
  for (const r of restarts) assert.deepEqual(r.raw, titles[2], 'Resume through the last update');
  assert.deepEqual(
    steps.slice(-4, -1).map((s) => [s.worker, s.raw]),
    [
      [2, titles[2]],
      [3, update({})],
      [3, titles[2]],
    ],
    'A fresh worker must reconstruct the discarded state',
  );
});

async function driveRoom(script, { fixture }) {
  const values = structuredClone(titles);
  const writer = values[2];
  const bootstrap = structuredClone(values[1]);
  if (fixture === 'distinctions') {
    const entries = values[1].entries;
    entries[field('explicit')] = { c: '6,0,a', d: null };
    entries[field('clear')] = { c: '7,0,a' };
    Object.assign(bootstrap.entries, {
      [field('explicit')]: { c: '6,0,a' },
      [field('clear')]: { c: '7,0,a' },
      [field('kept')]: { c: '8,0,a', d: null },
    });
  }
  const url = 'https://test.invalid/w:meta';
  for (const value of values) {
    await fetch(url, { method: 'POST', body: frame(value) });
    if (value === values[0]) await fetch(`${url}/snapshot/1`, { method: 'PUT', body: 'FLK2' });
  }
  return { writer, reader: writer, traffic: script.traffic, bootstrap, beforeLive: bootstrap };
}

test('transport report requires publication detection and the deleted record', async () => {
  for (const fault of ['none', 'silent', 'lost']) {
    const passes = fault === 'none';
    const reports = [];
    const code = await run({
      loader,
      driveRoom,
      inspect: () => ({}),
      io: { log: (s) => reports.push(JSON.parse(s)), error: assert.fail },
      driveAhead: async (script) => {
        if (fault !== 'silent')
          await fetch('https://test.invalid/w:meta', { method: 'POST', body: frame(titles[0]) });
        const restored = update(fault === 'lost' ? {} : { [deletedKey]: { c: '6,0,b', d: false } });
        return {
          restored,
          before: deletedRecord,
          after: deletedRecord,
          missing: undefined,
          traffic: script.traffic,
        };
      },
    });
    assert.equal(code, passes ? 0 : 1, `Unexpected status for ${fault}`);
    assert.equal(reports[0].passed, passes, 'The report must agree with the exit status');
  }
});

test('the replay guard blocks the observer method set', () => {
  const methods = ['deleteDoc', 'joinMetaRoom', 'openFlockDoc', 'restoreDoc', 'upsertDocMeta'];
  assert.deepEqual([...forbidden].sort(), methods, 'Every publication path needs an interceptor');
  const target = {},
    attempts = [];
  guard(target, attempts);
  for (const method of methods) assert.throws(() => target[method](), /prohibited/);
  assert.deepEqual(attempts, methods, 'Log each intercepted call');
});

test('transport deadlines follow the injected clock', async () => {
  let time = 0;
  await assert.rejects(
    until(() => false, 'fake feed', {
      now: () => time,
      timeout: 10,
      pause: async (ms) => {
        time += ms;
      },
    }),
    /Timed out waiting for fake feed/,
  );
  assert.equal(time, 20, 'Only the fake clock should advance');
});

test('failed storage setup cleans its injected scratch directory', async () => {
  const root = await mkdtemp(resolve('.cache-meta-'));
  try {
    const errors = [];
    const code = await store({
      root,
      prefix: 'probe-',
      loader,
      inspect: (path) => {
        assert.equal(path, root);
        return {};
      },
      storage: (load, dir) => {
        assert.equal(load, loader);
        assert.ok(dir.startsWith(resolve(root, 'probe-')));
        throw new Error('test storage');
      },
      io: { error: (e) => errors.push(e.message), log: assert.fail },
    });
    assert.equal(code, 2, 'Report setup errors separately');
    assert.deepEqual(errors, ['test storage'], 'Reach the supplied storage factory');
    assert.deepEqual(await readdir(root), [], 'Leave no replica behind');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
