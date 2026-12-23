/**
 * @file Capture synthetic metadata and check the report.
 *
 * Run with Node from the pinned scratch project. The probe creates disposable
 * replicas and writes the comparison report to standard output.
 *
 * The lifecycle, alternate and concurrency cases call common.mjs for loading
 * and capture. The check.mjs comparison determines report success. Call
 * run to collect and check a report.
 */
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdtemp, rm } from 'node:fs/promises';
import { capture, packageLoader, report } from './metadata-store/common.mjs';
import { consistent } from './metadata-store/check.mjs';

const id = 'session-a';
async function createReplica(loader, peer, storageAdapter = undefined) {
  const { LoroRepo } = await loader();
  const repo = await LoroRepo.create({ storageAdapter });
  const f = repo.getMeta();
  f.setPeerId(peer);
  const events = [],
    batches = [];
  repo.watch((event) => events.push(event));
  f.subscribe((batch) => batches.push(batch));
  const steps = [];
  return {
    repo,
    f,
    steps,
    async step(operation, doc = id) {
      f.commit();
      steps.push({
        operation,
        ...(await capture(repo, doc)),
        events: events.splice(0),
        batches: batches.splice(0),
      });
    },
    async finish() {
      await repo.destroy();
      return steps;
    },
  };
}
async function storageFactory(loader, baseDir) {
  const { FileSystemStorageAdaptor } = await loader('storage/filesystem');
  return () => new FileSystemStorageAdaptor({ baseDir });
}
async function lifecycle(replica, storage) {
  const a = await replica('a', storage());
  await a.step('absent');
  const operations = /** @type {const} */ ([
    ['upsertDocMeta', { x: 1, n: null, extra: 'unknown' }],
    ['deleteDoc'],
    ['upsertDocMeta', { x: undefined }],
    ['restoreDoc'],
  ]);
  for (const [method, ...args] of operations) {
    await a.repo[method](id, ...args);
    await a.step([method, ...args]);
  }
  await a.repo.persistMetaNow();
  const steps = await a.finish();
  const b = await replica('b', storage());
  await b.step('reopen');
  b.f.delete(['e', id]);
  await b.step('injected existence tombstone');
  return steps.concat(await b.finish());
}
async function alternate(replica, reverse) {
  const a = await replica('a');
  const writes = [
    [['m', id], { x: 1, extra: 4 }],
    [['m', id, 'x'], 2],
  ];
  a.f.put(['e', id], true);
  for (const pair of reverse ? writes.reverse() : writes) {
    a.f.put(...pair);
    await a.step(['synthetic put', ...pair]);
  }
  return a.finish();
}
async function concurrency(replica) {
  const a = await replica('a');
  await a.repo.upsertDocMeta(id, { old: 1 });
  const seed = a.f.exportJson();
  await a.finish();
  const branches = {};
  for (const peer of ['b', 'c']) {
    const r = await replica(peer);
    r.f.importJson(seed);
    const patch = { [peer]: 1, title: peer, nested: { [peer]: 1 } };
    await r.repo.upsertDocMeta(id, patch);
    await r.step(['upsertDocMeta', patch]);
    if (peer === 'b') {
      await r.repo.deleteDoc(id);
      await r.step('deleteDoc');
    }
    branches[peer] = await r.finish();
  }
  const orders = await replayOrders(replica, branches);
  return { seed, branches, orders };
}
async function replayOrders(replica, branches) {
  const orders = [];
  for (const order of ['bcc', 'cbb']) {
    const r = await replica('d');
    for (const peer of order) {
      r.f.importJson(branches[peer].at(-1).raw);
      await r.step(['importJson', peer]);
    }
    orders.push(await r.finish());
  }
  return orders;
}
async function identifiers(replica) {
  const a = await replica('a');
  for (const doc of ['session-', 'session-comment-z', 'machine-z', 'session-a:b', '']) {
    try {
      await a.repo.upsertDocMeta(doc, { x: 1 });
    } catch (error) {
      a.steps.push({ id: doc, error: error.message });
      continue;
    }
    await a.step('upsert x', doc);
  }
  return a.finish();
}
export function run(options = {}) {
  const {
    root = process.cwd(),
    loader = packageLoader(root),
    prefix = 'metadata-',
    storage = storageFactory,
  } = options;
  const replica = createReplica.bind(null, loader);
  return report(
    'metadata-store',
    async () => {
      const dir = await mkdtemp(resolve(root, prefix));
      try {
        return {
          lifecycle: await lifecycle(replica, await storage(loader, dir)),
          synthetic: [await alternate(replica, false), await alternate(replica, true)],
          concurrency: await concurrency(replica),
          identifiers: await identifiers(replica),
        };
      } finally {
        await rm(dir, { recursive: true, force: true });
      }
    },
    consistent,
    options,
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = await run();
}
