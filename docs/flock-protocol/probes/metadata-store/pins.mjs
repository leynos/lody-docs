/**
 * @file Check versions of the six reference packages.
 *
 * Call dependencies before loading packages or verify on stored reports.
 * This helper belongs to the synthetic metadata probes. It performs no
 * work on import. Run the corresponding probe to capture observations.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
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
export function dependencies(root = process.cwd()) {
  const packages = {};
  for (const name of Object.keys(pins)) {
    const path = resolve(root, 'node_modules', name, 'package.json');
    const { version } = JSON.parse(readFileSync(path, 'utf8'));
    packages[name] = { version };
  }
  verify(packages);
  return packages;
}
