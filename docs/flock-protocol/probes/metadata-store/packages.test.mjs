/**
 * @file Exercise the metadata contract through actual pinned package exports.
 *
 * Run node --test on this file from the scratch installation described in
 * the developer guide. common.mjs verifies packages and loads the repository.
 * wire.mjs drives room and ahead against an in-memory server, observer.mjs
 * measures publication and replay.mjs reconstructs the captured stream.
 * Generated branches use metadata-store-merge.mjs for expected winners.
 * The recovery.mjs helpers restart and revalidate each synthetic prefix.
 * No test loads stored results or opens a deployed workspace.
 */
import { recoveredAll } from './views.mjs';
import { withServer } from '../metadata-transport.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { winners, permutations, generator } from '../../../../tests/metadata-store-merge.mjs';
import { dependencies, load, capture } from './common.mjs';
import { observe } from './observer.mjs';
import { room, ahead } from './wire.mjs';
import { replay, completeViews, decode } from './replay.mjs';
import { distinctions, restart, revalidate } from './recovery.mjs';

dependencies();
const { LoroRepo } = await load();
const id = 'session-a';

test('live package readers converge and ordinary join publishes', async () => {
  const meta = await withServer(room, { mode: 'meta' });
  const named = await withServer(room, { mode: 'named' });
  for (const r of [meta, named]) {
    assert.deepEqual(r.bootstrap, r.beforeLive, 'Bootstrap must consume both snapshot and tail');
    assert.deepEqual(r.reader, r.writer, 'Live delivery must converge');
  }
  assert.ok(
    distinctions(await withServer(room, { fixture: 'distinctions' }), decode),
    'Update bytes must retain the null lost during import',
  );
  const ordinary = await withServer(ahead);
  assert.ok(
    ordinary.traffic.some((e) => e.method === 'POST'),
    'Joining an ahead replica must expose publication',
  );
  const trace = await replay(meta.traffic);
  assert.ok(recoveredAll(trace, meta.writer), 'Each replacement must recover');
  assert.ok(
    completeViews(trace.steps, meta.writer),
    'Every complete projection must match the writer',
  );
  assert.deepEqual(trace.attempts, [], 'Replay must avoid guarded calls');
  assert.deepEqual(trace.authored, [], 'Imports must not report local authorship');
  assert.equal(
    trace.handoff.changes[0].patch.interleaved,
    true,
    'The watch must capture an intervening import',
  );
  const result = await observe(ordinary.restored, meta.writer);
  assert.deepEqual(result.attempted, [], 'Guarded observer must avoid authoring calls');
  assert.deepEqual(result.calls, ['restoreDoc'], 'Recorder must intercept the deliberate restore');
  assert.deepEqual(
    result.traffic.map((e) => e.status),
    [200, 200, 403, 403, 403, 403],
    'Only reads may succeed',
  );
  assert.ok(
    result.events.some((e) => e.stage === 'local-control' && e.event.by === 'local'),
    'A real local write must be detected',
  );
  assert.deepEqual(
    result.views.map((v) => v.stage),
    ['bootstrap', 'reconnect'],
    'Require both observer reads',
  );
  assert.ok(
    result.events.filter((e) => e.stage !== 'local-control').every((e) => e.event.by !== 'local'),
    'Reject local events outside the deliberate control',
  );
  for (const view of result.views) {
    assert.equal(view.deleted.deleted, true, 'Deleted machine must stay deleted');
    assert.equal(view.missing, undefined, 'Missing machine must stay missing');
    assert.equal(view.session.meta.title, 'live', 'Observer must hydrate remote metadata');
  }
});

async function branch(peer, seed) {
  const repo = await LoroRepo.create({});
  try {
    const f = repo.getMeta();
    f.setPeerId(peer);
    if (seed) f.importJson(seed);
    await repo.upsertDocMeta(id, { [peer]: 1, title: peer, nested: { [peer]: 1 } });
    return f.exportJson();
  } finally {
    await repo.destroy();
  }
}

test('all permutations of three partial updates converge with each branch duplicated', async () => {
  const seed = await branch('seed');
  const branches = [];
  for (const peer of ['a', 'b', 'c']) branches.push(await branch(peer, seed));
  const expected = winners(branches);
  let count = 0;
  for (const order of permutations(branches)) {
    for (let i = 0; i < order.length; i++) {
      const reader = await LoroRepo.create({});
      try {
        const f = reader.getMeta();
        for (const item of [...order, order[i]]) f.importJson(item);
        const { record, raw } = await capture(reader, id);
        assert.deepEqual(
          raw.entries,
          expected,
          'Every key must follow clock precedence regardless of order',
        );
        assert.deepEqual(
          record.meta.nested,
          expected['["m","session-a","nested"]'].d,
          'Nested JSON must have one whole winner',
        );
        assert.equal(
          record.meta.title,
          expected['["m","session-a","title"]'].d,
          'Title must use the greatest clock',
        );
        count++;
      } finally {
        await reader.destroy();
      }
    }
  }
  assert.equal(count, 18, 'Cover six orders and three choices of replayed update');
});

function generatedBranches(n, pick) {
  const fields = ['status', 'a:b', 'a,b', 'π'];
  const shared = JSON.stringify(['m', id, fields[pick(fields.length)]]);
  return Array.from({ length: n }, (_, i) => {
    // Give each peer three distinct clocks, as a real writer would.
    const c = `${100 + pick(3)},${pick(2)},peer-${i}`;
    const entry = pick(2) ? { c, d: pick(100) } : { c };
    return {
      version: 0,
      entries: {
        [JSON.stringify(['e', id])]: { c: `50,0,peer-${i}`, d: true },
        [shared]: entry,
        [JSON.stringify(['m', id, `extra-${i}`])]: { c: `200,0,peer-${i}`, d: i },
      },
    };
  });
}

function expectedRecord(entries) {
  if (!Object.keys(entries).length) return undefined;
  const meta = {};
  for (const [key, entry] of Object.entries(entries)) {
    const [namespace, , field] = JSON.parse(key);
    if (namespace === 'm' && Object.hasOwn(entry, 'd')) meta[field] = entry.d;
  }
  return { meta, deleted: false };
}

async function checkPrefix(order, pick) {
  const stored = pick(order.length + 1);
  const cursor = pick(stored + 1);
  const position = {
    stored,
    durable: stored,
    cursor,
    end: order.length,
    worker: 1,
    stream: 'w:meta',
    action: 'generated',
  };
  const records = order.map((update, start) => ({ start, bytes: 1, update }));
  const r = await restart(() => LoroRepo.create({}), position, records);
  assert.deepEqual(
    r.recovered.entries,
    winners(order.slice(0, stored)),
    'Replacement must recover exactly the available prefix',
  );
  assert.deepEqual(r.raw.entries, winners(order), 'Resume must replay all missing winners');
  const record = expectedRecord(winners(order));
  assert.deepEqual(
    r.query,
    expectedRecord(winners(order.slice(0, stored))),
    'Query the stored prefix',
  );
  assert.deepEqual(r.record, record, 'Query the resumed winners');
  assert.deepEqual(r.scan, [{ docId: id, ...record }], 'Scan the resumed winners');
  const response = { stream: position.stream, from: cursor, next: order.length, upToDate: true };
  assert.equal(
    revalidate(position, response),
    cursor === order.length ? 'online' : 'blocked',
    'Only a cursor at the cutoff may validate an empty resume',
  );
  assert.notEqual(
    revalidate(position, { ...response, upToDate: false }),
    'online',
    'Unknown freshness must prevent validation',
  );
}

test('generated updates converge in package readers across restarts and duplicates', async () => {
  const pick = generator(20261221);
  for (const n of [2, 3, 4]) {
    for (let i = 0; i < 4; i++) {
      const branches = generatedBranches(n, pick);
      for (const order of permutations(branches))
        await checkPrefix([...order, order[pick(n)]], pick);
    }
  }
});
