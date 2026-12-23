/**
 * @file Capture synthetic traffic, reference imports and policy traces.
 *
 * Run with Node from the pinned scratch project. This entry point replaces
 * fetch during the experiment and emits both traffic and reader traces.
 *
 * The matches check compares room captures from wire.mjs before and after
 * live delivery. The report from common.mjs includes observer.mjs controls
 * and replay.mjs results checked by views.mjs. The run function
 * owns the experiment and withServer scopes fetch to one scenario.
 */
import { pathToFileURL } from 'node:url';
import { recoveredAll } from './metadata-store/views.mjs';
import { isDeepStrictEqual as equal } from 'node:util';
import { observe } from './metadata-store/observer.mjs';
import { distinctions } from './metadata-store/recovery.mjs';
import { report, packageLoader } from './metadata-store/common.mjs';
import { room, ahead, server } from './metadata-store/wire.mjs';
import { replay, decode, completeViews } from './metadata-store/replay.mjs';
function matches({ writer, reader, traffic, bootstrap, beforeLive }) {
  const snapshot = traffic.find((t) => t.pathname?.includes('/snapshot/'));
  const updates = traffic.filter((t) => t.method === 'POST').map((t) => decode(t.body));
  if (!snapshot) return false;
  return (
    equal(writer, reader) &&
    equal(bootstrap, beforeLive) &&
    updates.length === 3 &&
    Buffer.from(snapshot.body, 'base64').subarray(0, 4).toString() === 'FLK2'
  );
}
/** Install the scripted transport only for the lifetime of one scenario. */
export async function withServer(scenario, ...args) {
  const script = server();
  const original = globalThis.fetch;
  try {
    globalThis.fetch = script.handle;
    return await scenario(script, ...args);
  } finally {
    globalThis.fetch = original;
  }
}

async function experiment({
  root = process.cwd(),
  loader = packageLoader(root),
  clock = {},
  driveRoom = room,
  driveAhead = ahead,
}) {
  const options = { loader, clock };
  const meta = await withServer(driveRoom, { ...options, mode: 'meta' });
  const ordinary = await withServer(driveAhead, options);
  const observer = await observe(ordinary.restored, meta.writer, loader);
  return {
    meta,
    observer,
    nullable: await withServer(driveRoom, { ...options, mode: 'meta', fixture: 'distinctions' }),
    named: await withServer(driveRoom, { ...options, mode: 'named' }),
    ahead: ordinary,
    simulation: await replay(meta.traffic, loader),
  };
}

function silentReader({ attempted, initial, events }) {
  return (
    attempted.length === 0 &&
    equal(initial.entries, {}) &&
    events.filter((e) => e.stage !== 'local-control').every((e) => e.event.by !== 'local')
  );
}

function detectsWrites({ calls, events }) {
  return (
    equal(calls, ['restoreDoc']) &&
    events.some((e) => e.stage === 'local-control' && e.event.by === 'local')
  );
}

function readsOnly({ traffic }) {
  return (
    equal(
      traffic.filter((t) => t.stage !== 'control').map((t) => [t.stage, t.method, t.status]),
      [
        ['bootstrap', 'GET', 200],
        ['reconnect', 'GET', 200],
      ],
    ) && traffic.filter((t) => t.stage === 'control' && t.status === 403).length === 4
  );
}

function safeReplay({ detected, authored, attempts }) {
  return equal(detected, ['restoreDoc']) && authored.length === 0 && attempts.length === 0;
}

function resumed(simulation, writer) {
  return (
    equal(simulation.final, writer) &&
    recoveredAll(simulation, writer) &&
    completeViews(simulation.steps, writer)
  );
}

function retainedMachines({ views }, ahead) {
  const deleted = { meta: { name: 'old' }, deleted: true };
  const missing = { $undefined: true };
  const expected = ['bootstrap', 'reconnect'].map((stage) => ({ stage, deleted, missing }));
  const observed = views.map(({ stage, deleted, missing }) => ({ stage, deleted, missing }));
  return equal(
    [ahead.before, ahead.after, ahead.missing, observed],
    [deleted, deleted, missing, expected],
  );
}

function accepted({ meta, named, ahead, simulation, observer, nullable }) {
  const checks = {
    metadata: matches(meta),
    named: matches(named),
    nulls: distinctions(nullable, decode),
    observer: silentReader(observer),
    machines: retainedMachines(observer, ahead),
    writes: detectsWrites(observer),
    network: readsOnly(observer),
    publication: ahead.traffic.some((t) => t.method === 'POST'),
    replay: safeReplay(simulation),
    recovery: resumed(simulation, meta.writer),
  };
  return Object.values(checks).every(Boolean);
}

export function run(options = {}) {
  return report('metadata-transport', () => experiment(options), accepted, options);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = await run();
}
