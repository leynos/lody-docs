/**
 * @file Resolve public exports from a scratch installation.
 *
 * Use packageLoader with a root directory or load from the current directory.
 * This helper belongs to the synthetic metadata probes. It performs no
 * work on import. Run the corresponding probe to capture observations.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
export function load(subpath = 'index', root = process.cwd()) {
  const base = resolve(root, 'node_modules/loro-repo');
  const manifest = JSON.parse(readFileSync(resolve(base, 'package.json'), 'utf8'));
  const specifier = subpath === 'index' ? '.' : `./${subpath}`;
  return import(pathToFileURL(resolve(base, manifest.exports[specifier].import)).href);
}

export function packageLoader(root) {
  return (subpath = 'index') => load(subpath, root);
}
