/**
 * @file Instrument a synthetic receive-only application boundary before
 * opening the repository.
 *
 * Call observe with two synthetic exports in an isolated process. It
 * temporarily replaces fetch and repository methods and exercises deliberate
 * violations after shutdown.
 *
 * The observe export feeds metadata-transport.mjs. It uses load from
 * common.mjs and a local positive control to distinguish effective
 * interception from a silent recorder.
 */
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
    saved.set(key, Object.getOwnPropertyDescriptor(target, key));
    target[key] = () => {
      log.push(key);
      throw new Error('mutation denied');
    };
  }
  return () => {
    for (const [key, original] of saved) {
      if (original) Object.defineProperty(target, key, original);
      else delete target[key];
    }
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

/** The unguarded control uses the same listener as the guarded reader. */
async function actualWrite(LoroRepo, listen) {
  const repo = await LoroRepo.create({});
  try {
    repo.watch(listen);
    await repo.upsertDocMeta('machine-control', { name: 'deliberate' });
    repo.getMeta().commit();
    await tick();
  } finally {
    await repo.destroy();
  }
}

async function flockPrototype(LoroRepo) {
  const sample = await LoroRepo.create({});
  try {
    return Object.getPrototypeOf(sample.getMeta());
  } finally {
    await sample.destroy();
  }
}

export async function observe(restored, remote, loader = load) {
  const { LoroRepo } = await loader();
  const calls = [],
    traffic = [],
    events = [],
    views = [];
  let stage = 'setup';
  const listen = (event) => events.push({ stage, event });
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
    const prototype = await flockPrototype(LoroRepo);
    stage = 'initialization';
    const restoreFlock = intercept(prototype, ['put', 'delete'], calls);
    let initial, repo;
    try {
      repo = await LoroRepo.create({});
    } finally {
      restoreFlock();
    }
    try {
      repo.watch(listen);
      initial = repo.getMeta().exportJson();
      stage = 'cache';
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
    reset();
    stage = 'local-control';
    await actualWrite(LoroRepo, listen);
    return { attempted, calls, traffic, events, views, remote, initial };
  } finally {
    reset();
    globalThis.fetch = original;
  }
}
