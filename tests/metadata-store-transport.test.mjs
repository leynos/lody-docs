/** @file Check captured response scripts, coverage controls and read-only counterexamples. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { decode, statusOf } from '../docs/flock-protocol/probes/metadata-store/replay.mjs';
import { verify } from '../docs/flock-protocol/probes/metadata-store/common.mjs';

const fixture = JSON.parse(
  readFileSync(
    new URL('../docs/flock-protocol/probes/results-metadata-transport.json', import.meta.url),
    'utf8',
  ),
);
const { meta, named, ahead, simulation } = fixture.results;
for (const [name, room] of Object.entries({ meta, named })) {
  test(`${name} reader receives the snapshot, tail and live item`, () => {
    verify(fixture.packages);
    const posts = room.traffic.filter((t) => t.method === 'POST');
    const snapshot = room.traffic.find((t) => t.pathname?.includes('/snapshot/'));
    const bootstrap = room.traffic.find((t) => t.parts?.length === 2);
    assert.deepEqual(bootstrap.parts, [snapshot.body, posts[1].body]);
    assert.equal(Buffer.from(snapshot.body, 'base64').subarray(0, 4).toString(), 'FLK2');
    assert.equal(Number(bootstrap.headers['stream-snapshot-offset']), decode(posts[0].body).bytes);
    assert.ok(room.traffic.some((t) => t.frame?.includes(posts[2].body)));
    assert.deepEqual(room.reader, room.writer);
    const [initial, tail] = posts.slice(0, 2).map((t) => decode(t.body).update.entries);
    const retained = Object.keys(initial).filter((key) => !Object.hasOwn(tail, key));
    assert.ok(retained.length > 0);
    assert.deepEqual(room.bootstrap.entries, { ...initial, ...tail });
    assert.deepEqual(room.bootstrap, room.beforeLive);
    assert.notDeepEqual(room.bootstrap, room.writer);
    assert.throws(() => decode(posts[0].body.slice(0, -8)), /incomplete/);
  });
}
test('joining with previously imported data can publish it', () => {
  assert.ok(ahead.traffic.some((t) => t.method === 'POST'));
  assert.equal(ahead.after.deleted, true);
  assert.deepEqual(ahead.missing, { $undefined: true });
  assert.deepEqual(simulation.authored, []);
  assert.deepEqual(simulation.attempts, []);
  assert.deepEqual(simulation.detected, ['restoreDoc']);
});
test('a maximum alone cannot qualify a catalogue', () => {
  const { steps, final, handoff } = simulation;
  const hole = steps.find((s) => s.action.startsWith('last item'));
  assert.deepEqual(hole.version, meta.version);
  assert.notDeepEqual(hole.raw, final);
  assert.equal(hole.status, 'partial');
  assert.equal(steps.find((s) => s.cursor > s.durable).status, 'blocked');
  assert.deepEqual(
    new Set(steps.map((s) => s.status)),
    new Set(['partial', 'complete', 'blocked', 'stale', 'unsupported']),
  );
  for (const s of steps.filter((s) => s.status === 'complete')) {
    assert.equal(s.projected, s.end);
    assert.equal(s.applied, s.end);
    assert.equal(s.durable, s.end);
    assert.deepEqual(s.raw, meta.writer);
  }
  assert.equal(handoff.changes[0].patch.interleaved, true);
  assert.equal(handoff.staleScan.meta.interleaved, undefined);
});
test('a hole at any layer withholds completion', () => {
  const full = { durable: 10, applied: 10, projected: 10, end: 10, cursor: 0 };
  assert.equal(statusOf(full, 'online'), 'complete');
  for (const field of ['durable', 'applied', 'projected']) {
    assert.equal(statusOf({ ...full, [field]: 9 }, 'online'), 'partial');
  }
  assert.equal(statusOf(full, 'protected'), 'unsupported');
  assert.equal(statusOf(full, 'expired'), 'blocked');
});
