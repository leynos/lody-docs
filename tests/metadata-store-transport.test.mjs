/** @file Check captured response scripts, coverage controls and read-only counterexamples. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  decode,
  statusOf,
  completeViews,
} from '../docs/flock-protocol/probes/metadata-store/replay.mjs';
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
    assert.deepEqual(
      bootstrap.parts,
      [snapshot.body, posts[1].body],
      'Bootstrap must serve snapshot then tail',
    );
    assert.equal(
      Buffer.from(snapshot.body, 'base64').subarray(0, 4).toString(),
      'FLK2',
      'Identity snapshots must start with FLK2',
    );
    assert.equal(
      Number(bootstrap.headers['stream-snapshot-offset']),
      decode(posts[0].body).bytes,
      'Snapshot must cover exactly the first update',
    );
    assert.ok(
      room.traffic.some((t) => t.frame?.includes(posts[2].body)),
      'Live feed must carry the third POST',
    );
    assert.deepEqual(room.reader, room.writer, 'Live replay must converge with the writer');
    const [initial, tail] = posts.slice(0, 2).map((t) => decode(t.body).update.entries);
    const retained = Object.keys(initial).filter((key) => !Object.hasOwn(tail, key));
    assert.ok(retained.length > 0, 'Snapshot must contribute a key absent from the tail');
    assert.deepEqual(
      room.bootstrap.entries,
      { ...initial, ...tail },
      'Bootstrap entries must include both updates',
    );
    assert.deepEqual(room.bootstrap, room.beforeLive, 'Reader must catch up before live delivery');
    assert.notDeepEqual(
      room.bootstrap,
      room.writer,
      'Live change must be distinguishable from bootstrap',
    );
    assert.throws(
      () => decode(posts[0].body.slice(0, -8)),
      /incomplete/,
      'Truncated updates must fail decoding',
    );
  });
}
test('joining with previously imported data can publish it', () => {
  assert.ok(
    ahead.traffic.some((t) => t.method === 'POST'),
    'Ordinary join must expose initial publication in the control',
  );
  assert.equal(ahead.after.deleted, true, 'The deleted machine must stay deleted');
  assert.deepEqual(ahead.missing, { $undefined: true }, 'A missing machine must remain absent');
  assert.deepEqual(simulation.authored, [], 'Replay must emit no local authoring event');
  assert.deepEqual(simulation.attempts, [], 'Replay must avoid guarded operations');
  assert.deepEqual(
    simulation.detected,
    ['restoreDoc'],
    'The control must detect a restoration attempt',
  );
});
test('a maximum alone cannot qualify a catalogue', () => {
  const { steps, final, handoff } = simulation;
  const hole = steps.find((s) => s.action.startsWith('last item'));
  assert.deepEqual(hole.version, meta.version, 'The hole must share the complete version maximum');
  assert.notDeepEqual(hole.raw, final, 'The incomplete replica must lack earlier state');
  assert.equal(hole.status, 'partial', 'A hole must prevent completion');
  assert.equal(
    steps.find((s) => s.cursor > s.durable).status,
    'blocked',
    'A cursor ahead of durable input must block resume',
  );
  assert.deepEqual(
    new Set(steps.map((s) => s.status)),
    new Set(['partial', 'complete', 'blocked', 'stale', 'unsupported']),
    'Trace must cover all five classifications',
  );
  for (const s of steps.filter((s) => s.status === 'complete')) {
    assert.equal(s.projected, s.end, 'Projection must reach the cutoff');
    assert.equal(s.applied, s.end, 'Application must reach the cutoff');
    assert.equal(s.durable, s.end, 'Durable input must reach the cutoff');
    assert.deepEqual(s.raw, meta.writer, 'Complete raw state must match the writer');
  }
  assert.equal(
    handoff.changes[0].patch.interleaved,
    true,
    'Watch must deliver the interleaved field',
  );
  assert.equal(
    handoff.staleScan.meta.interleaved,
    undefined,
    'Earlier scan must exclude the later update',
  );
});
test('a hole at any layer withholds completion', () => {
  const full = { durable: 10, applied: 10, projected: 10, end: 10, cursor: 0 };
  assert.equal(
    statusOf(full, 'online'),
    'complete',
    'Matching progress must qualify the synthetic log',
  );
  for (const field of ['durable', 'applied', 'projected']) {
    assert.equal(
      statusOf({ ...full, [field]: 9 }, 'online'),
      'partial',
      `A gap in ${field} must prevent completion`,
    );
  }
  assert.equal(
    statusOf(full, 'protected'),
    'unsupported',
    'Unsupported protection must withhold the view',
  );
  assert.equal(statusOf(full, 'expired'), 'blocked', 'Expired progress must block resume');
});

test('completion requires a matching query and scan at the same cutoff', () => {
  assert.ok(
    completeViews(simulation.steps, meta.writer),
    'Complete scans and queries must match the writer',
  );
  assert.equal(completeViews([], meta.writer), false, 'An empty trace must never pass');
  for (const field of ['scan', 'record', 'raw']) {
    const copy = structuredClone(simulation.steps);
    copy.find((s) => s.status === 'complete')[field] = null;
    assert.equal(
      completeViews(copy, meta.writer),
      false,
      `Missing ${field} must invalidate completion`,
    );
  }
});
