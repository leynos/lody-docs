/**
 * @file Run the public metadata probes with pinned external packages.
 *
 * Set METADATA_PROBE_DIR to the trusted scratch installation described in
 * the developer guide. The normal node:test gate discovers this module.
 * It exports no API. Child processes isolate transport interception and
 * exercise the same metadata-store.mjs and metadata-transport.mjs commands
 * used to generate evidence, including filesystem reopen and live delivery.
 * packages.test.mjs adds black-box replay and ordering checks. No fixture
 * or mock replaces a package. An unset directory leaves these tests skipped.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const cwd = process.env.METADATA_PROBE_DIR;
const options = { skip: cwd ? false : 'Set METADATA_PROBE_DIR to the pinned scratch installation' };

function run(name, args = []) {
  const path = fileURLToPath(new URL(`../docs/flock-protocol/probes/${name}.mjs`, import.meta.url));
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const result = spawnSync(process.execPath, [...args, path], {
    cwd,
    env,
    encoding: 'utf8',
    timeout: 120000,
  });
  if (result.error) throw result.error;
  assert.equal(
    result.status,
    0,
    `${name} must succeed: ${result.stderr} ${result.stdout.slice(-1500)}`,
  );
  return result.stdout;
}

test(
  'the public store probe preserves membership and a field clear through reopen',
  options,
  () => {
    const { results, passed } = JSON.parse(run('metadata-store'));
    assert.equal(passed, true, 'All store comparisons must pass');
    const [, created, deleted, clear, restored, reopened] = results.lifecycle;
    assert.deepEqual(
      [created, deleted, clear, restored, reopened].map((s) => s.record.deleted),
      [false, true, true, false, false],
      'Only restore may revive the deleted record',
    );
    assert.equal(restored.record.meta.n, null, 'Before reopen the explicit null must be present');
    assert.deepEqual(
      reopened.record.meta,
      { extra: 'unknown' },
      'Reopen must retain the extra field and reproduce the null loss',
    );
    for (const field of ['x', 'n']) {
      const key = JSON.stringify(['m', 'session-a', field]);
      assert.deepEqual(
        reopened.raw.entries[key],
        { c: restored.raw.entries[key].c },
        `Reopen must retain the clock alone for ${field}`,
      );
    }
  },
);

test('the public transport probe observes both reads and rejects publication', options, () => {
  const { results, passed } = JSON.parse(run('metadata-transport'));
  assert.equal(passed, true, 'Transport controls must pass');
  const { observer, meta, simulation } = results;
  assert.deepEqual(
    observer.views.map((v) => v.stage),
    ['bootstrap', 'reconnect'],
    'Require both reads',
  );
  assert.deepEqual(observer.attempted, [], 'No guarded call may escape observation');
  assert.deepEqual(meta.bootstrap, meta.beforeLive, 'Bootstrap must include the tail');
  assert.deepEqual(meta.reader, meta.writer, 'Live update must reach the reader');
  assert.equal(simulation.restarts.length, 13, 'All interruption boundaries must be exercised');
});

test('the scratch package suite exercises reference replicas and merge orders', options, () => {
  run('metadata-store/packages.test', ['--test']);
});
