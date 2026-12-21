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
const offset = (n) => String(n).padStart(16, '0');
function multipart(parts) {
  return Buffer.concat([
    ...parts.flatMap((part) => [
      Buffer.from('--abc\r\nContent-Type: application/octet-stream\r\n\r\n'),
      part,
      Buffer.from('\r\n'),
    ]),
    Buffer.from('--abc--\r\n'),
  ]);
}
export function server() {
  const traffic = [],
    records = [];
  let snapshot,
    cut = 0,
    next = 0,
    count = 0;
  const streams = new Set();
  async function handle(input, init) {
    const request = new Request(input, init);
    const { pathname, searchParams } = new URL(request.url);
    const method = request.method;
    const body = Buffer.from(await request.arrayBuffer());
    const event = {
      method,
      pathname,
      offset: searchParams.get('offset'),
      live: searchParams.get('live'),
      body: body.toString('base64'),
    };
    traffic.push(event);
    if (method === 'POST') {
      records.push(body);
      next += body.length;
    }
    const publishes = method === 'PUT' && pathname.includes('/snapshot/');
    if (publishes && !snapshot) {
      snapshot = body;
      cut = next;
      count = records.length;
    }
    const headers = {
      'stream-next-offset': offset(next),
      'stream-snapshot-offset': snapshot ? offset(cut) : '-1',
      'stream-up-to-date': 'true',
      'producer-epoch': '0',
      'producer-seq': request.headers.get('producer-seq') ?? '0',
    };
    const status = ['GET', 'HEAD'].includes(method) ? 200 : 204;
    const data = respond(event, headers);
    Object.assign(event, { status, headers });
    return new Response(data, { status, headers });
  }
  function respond(event, headers) {
    const { pathname, method } = event;
    let data = null;
    if (pathname.endsWith('/bootstrap')) {
      headers['content-type'] = 'multipart/mixed; boundary=abc';
      const parts = [snapshot ?? Buffer.alloc(0), ...records.slice(count)];
      event.parts = parts.map((p) => p.toString('base64'));
      data = multipart(parts);
    } else if (event.live === 'sse') {
      headers['content-type'] = 'text/event-stream';
      headers['stream-sse-data-encoding'] = 'base64';
      let active;
      data = new ReadableStream({
        start(controller) {
          active = controller;
          streams.add(controller);
        },
        cancel() {
          streams.delete(active);
        },
      });
    } else if (method === 'GET') {
      data = Buffer.concat(records).subarray(Math.max(0, Number(event.offset)));
      event.reply = data.toString('base64');
    }
    return data;
  }
  function live() {
    const bytes = records.at(-1).toString('base64');
    const frame = `event: data\ndata: ${bytes}\n\nevent: control\ndata: ${JSON.stringify({ streamNextOffset: offset(next), streamCursor: 'c', upToDate: true })}\n\n`;
    traffic.push({ frame });
    for (const stream of streams) stream.enqueue(Buffer.from(frame));
  }
  return { handle, traffic, live, connected: () => streams.size, posted: () => records.length };
}
async function until(predicate, stage) {
  const deadline = Date.now() + 15000;
  while (!predicate()) {
    if (Date.now() > deadline) throw new Error(`Timed out waiting for ${stage}`);
    await delay(20);
  }
}
export async function room(named, distinctions = false) {
  const script = server();
  globalThis.fetch = script.handle;
  const { LoroRepo } = await load();
  const { StreamsTransportAdapter } = await load('transport/streams');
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
    await until(() => script.connected() >= 1, 'writer feed');
    const write = async (value, index) => {
      if (named) a.f.put(['m', 'session-a', 'title'], value);
      else
        await a.repo.upsertDocMeta(
          'session-a',
          distinctions ? distinctionPatch(value, index) : { title: value },
        );
      a.f.commit();
      await until(() => script.posted() >= index, 'append');
    };
    if (named) a.f.put(['snapshot-only'], true);
    await write('one', 1);
    await until(
      () => script.traffic.some((t) => t.method === 'PUT' && t.pathname.includes('/snapshot/')),
      'snapshot',
    );
    await write('two', 2);
    const beforeLive = a.f.exportJson();
    b = await open();
    await b.join();
    await until(() => script.connected() >= 2, 'reader feed');
    const bootstrap = b.f.exportJson();
    await write('live', 3);
    script.live();
    await until(() => b.f.get(['m', 'session-a', 'title']) === 'live', 'live title');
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
export async function ahead() {
  const { LoroRepo } = await load();
  const { StreamsTransportAdapter } = await load('transport/streams');
  const seed = await LoroRepo.create({});
  seed.getMeta().setPeerId('local');
  await seed.upsertDocMeta('machine-deleted', { name: 'old' });
  await seed.deleteDoc('machine-deleted');
  const restored = seed.getMeta().exportJson();
  await seed.destroy();
  const script = server();
  globalThis.fetch = script.handle;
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
    await until(() => script.posted() > 0, 'initial up-sync');
    const missing = await r.getDocMeta('machine-missing');
    const after = await r.getDocMeta('machine-deleted');
    return { restored, before, after, missing, events, traffic: script.traffic };
  } finally {
    await r.destroy();
  }
}

function distinctionPatch(title, index) {
  if (index === 1) return { title, clear: 1, kept: null };
  if (index === 2) return { title, clear: undefined, explicit: null };
  return { title };
}
