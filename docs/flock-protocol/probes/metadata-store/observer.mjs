/** @file Instrument a synthetic receive-only application boundary before opening the repository. */
import { setImmediate as tick } from 'node:timers/promises';
import { load } from './common.mjs';

const root = 'https://test.invalid/w:meta';
const forbidden = ['restoreDoc', 'upsertDocMeta', 'deleteDoc', 'joinMetaRoom', 'openFlockDoc'];
const publications = [
  ['PUT', ''],
  ['POST', ''],
  ['PUT', '/snapshot/1'],
  ['POST', '?ephemeral=presence'],
];

function intercept(target, methods, log) {
  const saved = new Map();
  for (const key of methods) {
    saved.set(key, target[key]);
    target[key] = () => {
      log.push(key);
      throw new Error('mutation denied');
    };
  }
  return () => {
    for (const [key, original] of saved) target[key] = original;
  };
}

async function positive(repo) {
  try {
    await repo.restoreDoc('machine-deleted');
  } catch (error) {
    if (error.message !== 'mutation denied') throw error;
  }
  for (const [method, path] of publications) await fetch(root + path, { method });
}

export async function observe(restored, remote) {
  const { LoroRepo } = await load();
  const calls = [],
    traffic = [],
    events = [],
    views = [];
  let stage = 'initialization';
  const original = globalThis.fetch;
  const reset = intercept(LoroRepo.prototype, forbidden, calls);
  globalThis.fetch = async (input, init) => {
    const request = new Request(input, init);
    const { method, url } = request;
    const allowed = method === 'GET' && url === root;
    traffic.push({ stage, method, url, status: allowed ? 200 : 403 });
    return allowed ? Response.json(remote) : new Response(null, { status: 403 });
  };
  try {
    const repo = await LoroRepo.create({});
    try {
      repo.watch((event) => events.push({ stage, event }));
      repo.getMeta().importJson(restored);
      for (stage of ['bootstrap', 'reconnect']) {
        const response = await fetch(root);
        repo.getMeta().importJson(await response.json());
        await tick();
        views.push({
          stage,
          deleted: await repo.getDocMeta('machine-deleted'),
          missing: await repo.getDocMeta('machine-missing'),
          session: await repo.getDocMeta('session-a'),
          raw: repo.getMeta().exportJson(),
        });
      }
    } finally {
      stage = 'shutdown';
      await repo.destroy();
    }
    const attempted = calls.slice();
    stage = 'control';
    const separate = await LoroRepo.create({});
    try {
      await positive(separate);
    } finally {
      await separate.destroy();
    }
    return { attempted, calls, traffic, events, views, remote };
  } finally {
    reset();
    globalThis.fetch = original;
  }
}
