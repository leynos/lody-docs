/**
 * @file Exercise the metadata contract through actual pinned package exports.
 *
 * Run node --test on this file from the scratch installation described in
 * the developer guide. common.mjs verifies packages and loads the repository.
 * wire.mjs drives room and ahead against an in-memory server, observer.mjs
 * measures publication and replay.mjs reconstructs the captured stream.
 * The permutation test compares independent writes with per-key winners.
 * No test loads stored results or opens a deployed workspace.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { dependencies, load, capture } from './common.mjs';
import { observe } from './observer.mjs';
import { room, ahead } from './wire.mjs';
import { replay, completeViews, decode } from './replay.mjs';
import { recoveredAll, distinctions } from './recovery.mjs';

dependencies();
const { LoroRepo } = await load();
const id = 'session-a';

test('live package readers converge and ordinary join publishes', async (t) => {
  const original = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = original;
  });
  const meta = await room(false);
  const named = await room(true);
  for (const r of [meta, named]) {
    assert.deepEqual(r.bootstrap, r.beforeLive, 'Bootstrap must consume both snapshot and tail');
    assert.deepEqual(r.reader, r.writer, 'Live delivery must converge');
  }
  assert.ok(
    distinctions(await room(false, true), decode),
    'Update bytes must retain the null lost during import',
  );
  const ordinary = await ahead();
  assert.ok(
    ordinary.traffic.some((e) => e.method === 'POST'),
    'Joining an ahead replica must expose publication',
  );
  const trace = await replay(meta.traffic);
  assert.ok(recoveredAll(trace), 'Each replacement must recover');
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

function* permutations(items) {
  if (!items.length) {
    yield [];
    return;
  }
  for (const item of items) {
    for (const suffix of permutations(items.filter((x) => x !== item))) yield [item, ...suffix];
  }
}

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

function compare(a, b) {
  const [at, ac, ap] = a.c.split(',');
  const [bt, bc, bp] = b.c.split(',');
  return (
    Number(at) - Number(bt) ||
    Number(ac) - Number(bc) ||
    Buffer.compare(Buffer.from(ap), Buffer.from(bp))
  );
}
function winners(updates) {
  const entries = new Map();
  for (const update of updates) {
    for (const [key, entry] of Object.entries(update.entries)) {
      const current = entries.get(key);
      if (!current || compare(entry, current) > 0) entries.set(key, entry);
    }
  }
  return Object.fromEntries(entries);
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
