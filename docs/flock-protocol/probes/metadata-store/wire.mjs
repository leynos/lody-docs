/**
 * @file Simulate Streams in memory. No request is forwarded.
 *
 * Use room and ahead from the transport probe in an isolated process. They
 * supply scripted responses and retain request bytes for independent
 * inspection.
 *
 * The metadata-transport.mjs driver calls room and ahead to compare readers
 * and detect initial publication. The server export enables offline tests.
 * Repository adapters come from common.mjs.
 */
import { setTimeout as delay } from 'node:timers/promises';
import { load } from './common.mjs';
export { server } from './server.mjs';
import { distinctionPatch } from './fixture.mjs';
export async function until(
  predicate,
  stage,
  { now = Date.now, timeout = 15000, pause = (ms) => delay(ms) } = {},
) {
  const deadline = now() + timeout;
  while (!predicate()) {
    if (now() >= deadline) throw new Error(`Timed out waiting for ${stage}`);
    await pause(20);
  }
}
export async function room(
  script,
  { mode = 'meta', fixture = 'plain', loader = load, clock = {} } = {},
) {
  const named = mode === 'named';
  const distinctions = fixture === 'distinctions';
  const wait = (predicate, stage) => until(predicate, stage, clock);
  const { LoroRepo } = await loader();
  const { StreamsTransportAdapter } = await loader('transport/streams');
  async function open() {
    const transportAdapter = new StreamsTransportAdapter({
      baseUrl: 'https://test.invalid',
      bucketId: 'lody01',
      auth: 'dummy',
      metaStreamId: 'w:meta',
      flockDocStreamId: () => 'w:mf:b',
      snapshotCodec: { compress: (x) => x, decompress: (x) => x },
      snapshotUpload: {
        canUpload: async () => true,
        debounceMs: 100,
        minBytesSinceRemoteSnapshot: 1,
      },
    });
    const repo = await LoroRepo.create({ transportAdapter });
    const f = named ? (await repo.openFlockDoc('b')).flock : repo.getMeta();
    const join = () => (named ? repo.joinFlockDocRoom('b') : repo.joinMetaRoom());
    return { repo, f, join };
  }
  const a = await open();
  let b;
  try {
    a.f.setPeerId('a');
    await a.join();
    await wait(() => script.connected() >= 1, 'writer feed');
    const write = async (value, index) => {
      if (named) a.f.put(['m', 'session-a', 'title'], value);
      else
        await a.repo.upsertDocMeta(
          'session-a',
          distinctions ? distinctionPatch(value, index) : { title: value },
        );
      a.f.commit();
      await wait(() => script.posted() >= index, 'append');
    };
    if (named) a.f.put(['snapshot-only'], true);
    await write('one', 1);
    await wait(
      () => script.traffic.some((t) => t.method === 'PUT' && t.pathname.includes('/snapshot/')),
      'snapshot',
    );
    await write('two', 2);
    const beforeLive = a.f.exportJson();
    b = await open();
    await b.join();
    await wait(() => script.connected() >= 2, 'reader feed');
    const bootstrap = b.f.exportJson();
    await write('live', 3);
    script.live();
    await wait(() => b.f.get(['m', 'session-a', 'title']) === 'live', 'live title');
    const result = {
      traffic: script.traffic,
      bootstrap,
      beforeLive,
      writer: a.f.exportJson(),
      reader: b.f.exportJson(),
      version: b.f.version(),
      inclusive: b.f.inclusiveVersion(),
    };
    return result;
  } finally {
    await Promise.all([b?.repo.destroy(), a.repo.destroy()]);
  }
}

/** Positive control for publication without an application write during join. */
export async function ahead(script, { loader = load, clock = {} } = {}) {
  const { LoroRepo } = await loader();
  const { StreamsTransportAdapter } = await loader('transport/streams');
  const seed = await LoroRepo.create({});
  seed.getMeta().setPeerId('local');
  await seed.upsertDocMeta('machine-deleted', { name: 'old' });
  await seed.deleteDoc('machine-deleted');
  const restored = seed.getMeta().exportJson();
  await seed.destroy();
  const transportAdapter = new StreamsTransportAdapter({
    baseUrl: 'https://test.invalid',
    bucketId: 'lody01',
    auth: 'dummy',
    metaStreamId: 'w:meta',
    snapshotCodec: { compress: (x) => x, decompress: (x) => x },
  });
  const r = await LoroRepo.create({ transportAdapter });
  try {
    const events = [];
    r.watch((e) => events.push(e));
    r.getMeta().importJson(restored);
    const before = await r.getDocMeta('machine-deleted');
    await r.joinMetaRoom();
    await until(() => script.posted() > 0, 'initial up-sync', clock);
    const missing = await r.getDocMeta('machine-missing');
    const after = await r.getDocMeta('machine-deleted');
    return { restored, before, after, missing, events, traffic: script.traffic };
  } finally {
    await r.destroy();
  }
}
