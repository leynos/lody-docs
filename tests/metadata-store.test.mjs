/** @file Run with node --test to check the store fixture and inject faults without Loro. */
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
  assert.equal(consistent(fixture.results), true);
  assert.equal(fixture.passed, true);
  assert.throws(() => verify({ ...fixture.packages, 'loro-repo': { version: '0' } }), /loro-repo/);
});
test('omission, undefined and null survive as three observations', () => {
  const copy = JSON.parse(JSON.stringify({ clear: undefined, n: null }, encode));
  assert.deepEqual(copy, { clear: { $undefined: true }, n: null });
});
for (const [fault, damage] of Object.entries({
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
    assert.equal(consistent(copy), false);
  });
}
test('a mismatch produces a report but failed execution does not', async () => {
  const reports = [],
    errors = [];
  const io = { log: (s) => reports.push(JSON.parse(s)), error: (e) => errors.push(e) };
  const run = async () => ({ ok: false });
  assert.equal(await report('fake', run, (r) => r.ok, { io, inspect: () => ({}) }), 1);
  assert.equal(
    await report('fake', run, (r) => r.ok, {
      io,
      inspect: () => {
        verify({});
        return {};
      },
    }),
    2,
  );
  assert.equal(reports.length, 1);
  assert.equal(reports[0].passed, false);
  assert.equal(errors.length, 1);
});
