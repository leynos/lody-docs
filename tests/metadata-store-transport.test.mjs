/**
 * @file Check captured response scripts, coverage controls and read-only
 * counterexamples.
 *
 * These are offline unit tests. The package integration tests run through
 * metadata-store-integration.test.mjs with a separate scratch installation.
 * Run with node --test. The suite compares saved traffic with query results
 * and injects coverage and projection faults.
 *
 * These node:test cases use decode, statusOf and completeViews from
 * replay.mjs and verify from common.mjs. They check the evidence used to
 * classify catalogue coverage and export no API.
 */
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
test('correct framing does not excuse a malformed scripted update', () => {
  const key = '["e","session-a"]';
  for (const update of [
    null,
    [],
    1,
    { version: 1, entries: {} },
    ...[
      null,
      [],
      3,
      { [key]: null },
      { [key]: {} },
      { [key]: { c: 'bad' } },
      { '{}': { c: '1,0,a' } },
    ].map((entries) => ({ version: 0, entries })),
  ]) {
    const payload = Buffer.from(JSON.stringify(update));
    const length = Buffer.alloc(4);
    length.writeUInt32BE(payload.length);
    const frame = Buffer.concat([length, payload]).toString('base64');
    assert.throws(() => decode(frame), /invalid|unsupported/, 'Reject a malformed update');
  }
});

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

test('reconnect needs a continuous response and a fresh cutoff', () => {
  const reconnect = simulation.steps.filter((s) => s.action === 'scripted reconnect');
  assert.deepEqual(
    reconnect.map((s) => s.status),
    ['stale', 'blocked', 'complete'],
    'Only the verified reconnect may complete',
  );
  const last = reconnect.at(-1);
  assert.deepEqual(
    last.response,
    { stream: last.stream, from: last.cursor, next: last.end, upToDate: true },
    'The response must cover the stored cursor through the current end',
  );
});

test('each interrupted worker rebuilds the durable prefix and recovers by resume', () => {
  const { steps, restarts } = simulation;
  const boundaries = steps.filter((s) => s.interruption);
  assert.equal(restarts.length, 13, 'The initial boundary and four per update must restart');
  for (const [i, r] of restarts.entries()) {
    const s = boundaries[i];
    const label = `${s.action} at ${s.durable}`;
    assert.equal(r.freshness, 'unverified', 'A recovered prefix cannot prove freshness');
    assert.equal(r.durable, s.durable, `Recover only stored bytes for ${label}`);
    assert.equal(
      r.prefixCoverage,
      s.durable === s.end ? 'through-old-cutoff' : 'partial',
      `Recovered coverage must match prefix for ${label}`,
    );
    assert.equal(r.received[0] ?? s.end, s.cursor, `Resume at saved cursor for ${label}`);
    assert.deepEqual(r.raw, meta.writer, `Resume must recover the raw state for ${label}`);
    assert.deepEqual(
      r.scan,
      [{ docId: 'session-a', deleted: false, meta: { title: 'live' } }],
      `Scan must recover the title for ${label}`,
    );
    assert.equal(r.record.meta.title, 'live', `Query must recover the title for ${label}`);
  }
});

test('observer detects local and transport attempts throughout the scripted lifecycle', () => {
  const { observer } = fixture.results;
  assert.deepEqual(observer.initial.entries, {}, 'Creation must not seed authoring entries');
  const writes = observer.events.filter((e) => e.event.by === 'local');
  assert.ok(writes.length > 0, 'An actual local write must reach the recorder');
  assert.ok(
    writes.every((e) => e.stage === 'local-control' && e.event.docId === 'machine-control'),
    'Only the deliberate control may author',
  );
  assert.deepEqual(observer.attempted, [], 'No guarded call may precede the positive controls');
  assert.deepEqual(observer.calls, ['restoreDoc'], 'A deliberate restore must be caught');
  assert.deepEqual(
    observer.traffic.map((t) => [t.stage, t.method, t.status]),
    [
      ['bootstrap', 'GET', 200],
      ['reconnect', 'GET', 200],
      ['control', 'PUT', 403],
      ['control', 'POST', 403],
      ['control', 'PUT', 403],
      ['control', 'POST', 403],
    ],
    'Only the two reads may succeed, including during creation and teardown',
  );
  assert.equal(observer.views.length, 2, 'Inspect the machines after both reads');
  for (const v of observer.views) {
    assert.equal(v.deleted.deleted, true, 'The cached machine must stay deleted');
    assert.deepEqual(v.missing, { $undefined: true }, 'The absent machine must stay missing');
    assert.equal(v.session.meta.title, 'live', 'Remote imports must reach the observer');
  }
});

test('the original tail distinguishes explicit null from a clear even when import loses it', () => {
  const { nullable } = fixture.results;
  const tail = decode(nullable.traffic.filter((t) => t.method === 'POST')[1].body).update.entries;
  const key = (name) => JSON.stringify(['m', 'session-a', name]);
  const raw = nullable.bootstrap.entries;
  assert.equal(tail[key('explicit')].d, null, 'Update bytes must contain explicit null');
  assert.equal(Object.hasOwn(tail[key('clear')], 'd'), false, 'Cleared field must omit data');
  assert.deepEqual(
    raw[key('explicit')],
    { c: tail[key('explicit')].c },
    'Imported update lost null but retained the clock',
  );
  assert.equal(raw[key('kept')].d, null, 'Snapshot null must survive');
  assert.equal(Object.hasOwn(raw, key('absent')), false, 'Never-written field must stay absent');
});
