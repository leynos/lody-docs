/**
 * @file Load scratch packages, sample queries and emit JSON for the metadata
 * probes.
 *
 * Import these helpers from either capture entry point. The current directory
 * supplies the pinned packages. Errors and comparison failures have distinct
 * exit statuses.
 *
 * Both metadata-store.mjs and metadata-transport.mjs use report. The
 * dependencies and verify functions check versions, load resolves public
 * exports, capture reads the replica and encode preserves undefined.
 */
import { setImmediate as tick } from 'node:timers/promises';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const pins = {
  'loro-repo': '0.25.0',
  '@loro-dev/flock-wasm': '0.5.0',
  '@loro-dev/streams-client': '0.12.2',
  '@loro-dev/streams-crdt': '0.20.0',
  'loro-crdt': '1.17.0',
  effect: '4.0.2',
};
export function verify(packages) {
  for (const [name, version] of Object.entries(pins)) {
    if (packages[name]?.version !== version) throw new Error(`Expected ${name}@${version}`);
  }
}
export function dependencies() {
  const packages = {};
  for (const name of Object.keys(pins)) {
    const path = resolve('node_modules', name, 'package.json');
    const { version } = JSON.parse(readFileSync(path, 'utf8'));
    packages[name] = { version };
  }
  verify(packages);
  return packages;
}
export function load(subpath = 'index') {
  const base = resolve('node_modules/loro-repo');
  const manifest = JSON.parse(readFileSync(resolve(base, 'package.json'), 'utf8'));
  const specifier = subpath === 'index' ? '.' : `./${subpath}`;
  return import(pathToFileURL(resolve(base, manifest.exports[specifier].import)).href);
}
export const encode = (_, value) => (value === undefined ? { $undefined: true } : value);
export async function capture(repo, id) {
  const f = repo.getMeta();
  const immediate = await repo.getDocMeta(id);
  await tick();
  return {
    id,
    immediate,
    raw: f.exportJson(),
    version: f.version(),
    inclusive: f.inclusiveVersion(),
    record: await repo.getDocMeta(id),
  };
}
export async function report(
  probe,
  run,
  check,
  { io = { log: console.log, error: console.error }, inspect = dependencies } = {},
) {
  try {
    const packages = inspect();
    const results = JSON.parse(JSON.stringify(await run(), encode));
    const passed = check(results);
    io.log(JSON.stringify({ probe, node: process.version, packages, passed, results }, encode, 2));
    return passed ? 0 : 1;
  } catch (error) {
    io.error(error);
    return 2;
  }
}
