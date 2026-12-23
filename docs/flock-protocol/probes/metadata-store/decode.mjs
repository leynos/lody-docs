/**
 * @file Validate and decode scripted Streams frames.
 *
 * Pass decode one base64 body or decodeLog the captured request sequence.
 * This helper belongs to the synthetic metadata probes. It performs no
 * work on import. Run the corresponding probe to capture observations.
 */
function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/** Only the tuple keys and clock forms used in these scripted rooms. */
function checkEntry([key, value]) {
  const tuple = JSON.parse(key);
  const nonempty = Array.isArray(tuple) && tuple.length > 0;
  if (!nonempty || !tuple.every((part) => typeof part === 'string')) {
    throw new Error('invalid scripted key');
  }
  const clock = isObject(value) ? value.c : undefined;
  if (typeof clock !== 'string' || !/^[0-9]+,[0-9]+,.+$/u.test(clock)) {
    throw new Error('invalid scripted entry');
  }
}

export function decode(body) {
  const bytes = Buffer.from(body, 'base64');
  if (bytes.readUInt32BE() !== bytes.length - 4) throw new Error('incomplete or multiple items');
  const update = JSON.parse(bytes.subarray(4).toString());
  if (!isObject(update) || update.version !== 0) throw new Error('unsupported version');
  if (!isObject(update.entries)) throw new Error('invalid entries');
  for (const pair of Object.entries(update.entries)) checkEntry(pair);
  return { bytes: bytes.length, update };
}

export function decodeLog(traffic) {
  const records = traffic.filter((t) => t.method === 'POST').map((t) => decode(t.body));
  let end = 0;
  for (const record of records) {
    record.start = end;
    end += record.bytes;
  }
  return { records, end };
}
