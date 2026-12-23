/**
 * @file Validate store captures against raw entries and observed query
 * behaviour in probes and tests.
 *
 * Call consistent with a serialized store report payload. It compares field
 * projections, replay orders and synthetic key shapes without loading the
 * upstream packages.
 *
 * The consistent export is shared by metadata-store.mjs and metadata-
 * store.test.mjs. It compares records with entries using node:util so a
 * damaged fixture cannot establish compatibility.
 */
import { isDeepStrictEqual as equal } from 'node:util';

function projected({ raw, record, id }) {
  const entries = raw.entries;
  const existence = entries[JSON.stringify(['e', id])]?.d;
  if (existence === undefined) return record?.$undefined === true;
  const fields = [];
  for (const [key, entry] of Object.entries(entries)) {
    const [prefix, doc, field] = JSON.parse(key);
    if (prefix !== 'm' || doc !== id) continue;
    if (Object.hasOwn(entry, 'd')) fields.push([field, entry.d]);
  }
  return equal(record, { deleted: !existence, meta: Object.fromEntries(fields) });
}
function cleared(entry) {
  return typeof entry?.c === 'string' && !Object.hasOwn(entry, 'd');
}

function lifecycleMatches(steps) {
  if (steps.length !== 7 || !steps.every(projected)) return false;
  const [, created, deleted, clear, restored, reopened, missing] = steps;
  const x = '["m","session-a","x"]';
  const membership = [created, deleted, clear, restored, reopened].map((s) => s.record.deleted);
  return [
    equal(membership, [false, true, true, false, false]),
    created.record.meta?.n === null,
    cleared(clear.raw.entries[x]),
    equal(restored.raw.entries[x], reopened.raw.entries[x]),
    cleared(missing.raw.entries['["e","session-a"]']),
  ].every(Boolean);
}
function converges({ orders }) {
  if (orders.length !== 2) return false;
  const final = orders[0].at(-1);
  if (!final?.record?.meta) return false;
  const { b, c } = final.record.meta;
  if (!equal({ b, c }, { b: 1, c: 1 })) return false;
  return orders.every((order) => {
    if (order.length !== 3) return false;
    return [
      order.every(projected),
      equal(order[1].raw, final.raw),
      equal(order[2].raw, final.raw),
    ].every(Boolean);
  });
}
function identifiersMatch(rows) {
  const ids = ['session-', 'session-comment-z', 'machine-z', 'session-a:b', ''];
  const expected = ids.map((id) => ({ id, record: { meta: { x: 1 }, deleted: false } }));
  const actual = rows.map(({ id, record }) => ({ id, record }));
  return equal(actual, expected) && rows.every(projected);
}

function syntheticMatches(pair, index) {
  const parent = [['m', 'session-a'], { x: 1, extra: 4 }];
  const field = [['m', 'session-a', 'x'], 2];
  const writes = [
    [parent, field],
    [field, parent],
  ][index];
  const meta = [parent[1], { x: field[1] }][index];
  const expected = writes.map(([key, value]) => ({
    operation: ['synthetic put', key, value],
    record: { meta, deleted: false },
    data: value,
  }));
  const observed = pair.map(({ operation, record, raw }) => ({
    operation,
    record,
    data: raw.entries[JSON.stringify(operation[1])]?.d,
  }));
  return equal(observed, expected);
}

export function consistent({ lifecycle, synthetic, concurrency, identifiers }) {
  return [
    lifecycleMatches(lifecycle),
    converges(concurrency),
    identifiersMatch(identifiers),
    synthetic.length === 2 && synthetic.every(syntheticMatches),
  ].every(Boolean);
}
