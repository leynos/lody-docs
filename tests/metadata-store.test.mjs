/**
 * @file Run with node --test to check the store fixture and inject faults
 * without Loro.
 *
 * These are offline unit tests. The package integration tests run through
 * metadata-store-integration.test.mjs with a separate scratch installation.
 * Run with node --test. The tests inject malformed projections and compare
 * exit behaviour without invoking published packages.
 *
 * These node:test cases import consistent from check.mjs and verify, encode
 * and report from common.mjs. They guard the reliability of the metadata
 * reference and export no API.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { verify, encode, report } from '../docs/flock-protocol/probes/metadata-store/common.mjs';
import { consistent } from '../docs/flock-protocol/probes/metadata-store/check.mjs';

const fixture = JSON.parse(
  readFileSync(
    new URL('../docs/flock-protocol/probes/results-metadata-store.json', import.meta.url),
    'utf8',
  ),
);

test('stored projections and duplicate replay agree with raw entries', () => {
  verify(fixture.packages);
  assert.equal(
    consistent(fixture.results),
    true,
    'Stored observations must agree with the exports',
  );
  assert.equal(fixture.passed, true, 'The recorded comparison must have succeeded');
  assert.throws(
    () => verify({ ...fixture.packages, 'loro-repo': { version: '0' } }),
    /loro-repo/,
    'A mismatched repository version must fail loading',
  );
});
test('omission, undefined and null survive as three observations', () => {
  const copy = JSON.parse(JSON.stringify({ clear: undefined, n: null }, encode));
  assert.deepEqual(
    copy,
    { clear: { $undefined: true }, n: null },
    'Undefined and null must remain distinct from omission',
  );
});
for (const [fault, damage] of Object.entries({
  missingFinal: (r) => {
    r.concurrency.orders[0].at(-1).record = { $undefined: true };
  },
  missingCreation: (r) => {
    const created = r.lifecycle[1];
    delete created.raw.entries['["e","session-a"]'];
    created.record = { $undefined: true };
  },
  identifier: (r) => {
    r.identifiers[0] = { id: 'session-', error: 'rejected' };
  },
  mixedKeys: (r) => {
    r.synthetic[1][1].record.meta.x = 99;
  },
  projection: (r) => {
    r.lifecycle[1].record.meta.x = 99;
  },
  tombstone: (r) => {
    delete r.lifecycle[3].raw.entries['["m","session-a","x"]'];
  },
  provenance: (r) => {
    r.synthetic[0][0].operation[0] = 'upsertDocMeta';
  },
  replay: (r) => {
    r.concurrency.orders.pop();
  },
})) {
  test(`reject damaged evidence: ${fault}`, () => {
    const copy = structuredClone(fixture.results);
    damage(copy);
    assert.equal(consistent(copy), false, `Damage to ${fault} must invalidate the capture`);
  });
}
test('a mismatch produces a report but failed execution does not', async () => {
  const reports = [],
    errors = [];
  const io = { log: (s) => reports.push(JSON.parse(s)), error: (e) => errors.push(e) };
  const run = async () => ({ ok: false });
  assert.equal(
    await report('fake', run, (r) => r.ok, { io, inspect: () => ({}) }),
    1,
    'A behavioural mismatch must return one',
  );
  assert.equal(
    await report('fake', run, (r) => r.ok, {
      io,
      inspect: () => {
        verify({});
        return {};
      },
    }),
    2,
    'An execution error must return two',
  );
  assert.equal(reports.length, 1, 'Only a completed comparison may emit a report');
  assert.equal(reports[0].passed, false, 'A mismatch must be reported as failed');
  assert.equal(errors.length, 1, 'Execution failure must emit one diagnostic');
});
