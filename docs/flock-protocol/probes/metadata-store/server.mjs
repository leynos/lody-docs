/**
 * @file Serve the synthetic Streams log without forwarding requests.
 *
 * Pass the server handle to the isolated transport driver for one scenario.
 * This helper belongs to the synthetic metadata probes. It performs no
 * work on import. Run the corresponding probe to capture observations.
 */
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
