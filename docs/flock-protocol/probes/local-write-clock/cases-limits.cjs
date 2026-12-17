/**
 * @file Cases for the limits of the logical counter, seeded through a JSON import.
 *
 * Each case runs on fresh replicas and records its steps through the context
 * the harness supplies.
 */

const { T0, TARGET, bundleWithClock, errorText, observe } = require('./harness.cjs');
const { COUNTER_MAX } = require('./rule.cjs');

/**
 * Register this module's cases.
 *
 * @param add `(id, title, run)`, which registers one case
 * @param Flock the package's `Flock` class
 */
function addLimitsCases(add, Flock) {
  // Counter boundaries, seeded through a JSON import.
  const seededCounters = [
    ['2^31 - 1', 2n ** 31n - 1n],
    ['2^32 - 1', 2n ** 32n - 1n],
    ['2^53 - 2', 2n ** 53n - 2n],
    ['2^63 - 3', 2n ** 63n - 3n],
    ['2^63 - 1', 2n ** 63n - 1n],
  ];
  for (const [label, counter] of seededCounters) {
    for (const peer of ['peer-r', 'peer-a']) {
      const id = `O-COUNTER-${label.replaceAll(' ', '')}-${peer === 'peer-r' ? 'REMOTE' : 'OWN'}`;
      add(id, `highest counter seeded at ${label} by ${peer}`, (c) => {
        const flock = c.replica('peer-a');
        flock.importJson(bundleWithClock(Flock, `${T0},${counter},${peer}`));
        c.look(flock, ['seed'], 'seeded by importJson');
        c.put(flock, TARGET, 'one', T0, T0);
        c.put(flock, TARGET, 'two', T0);
        c.put(flock, TARGET, 'three', T0 - 5);
        c.delete(flock, TARGET, T0);
        c.put(flock, TARGET, 'advancing control', T0 + 1);
        c.put(flock, TARGET, 'after the control', T0 + 1);
      });
    }
  }
  add('O-LIMIT-NO-OPS', 'writes that would change nothing, at the counter limit', (c) => {
    const flock = c.replica('peer-a');
    flock.importJson(bundleWithClock(Flock, `${T0},${COUNTER_MAX},peer-r`));
    c.look(flock, ['seed'], 'seeded by importJson');
    c.put(flock, ['seed'], 'seed', T0, T0);
    c.delete(flock, ['never-written'], T0);
    c.put(flock, ['seed'], 'seed', T0 + 1);
    c.delete(flock, ['never-written'], T0 + 1);
    c.look(flock, ['seed'], 'after the four writes');
  });
  add('O-COUNTER-RESTART', 'a counter above 2^32 survives a restart', (c) => {
    const flock = c.replica('peer-a');
    flock.importJson(bundleWithClock(Flock, `${T0},${2n ** 32n + 7n},peer-a`));
    c.look(flock, ['seed'], 'seeded by importJson');
    c.reopen(flock, {
      via: 'exportFile',
      peerId: 'peer-a',
      wallTime: T0,
      writes: [{ op: 'put', key: TARGET, value: 'after restart' }],
    });
  });
  add('O-IMPORT-REJECTED', 'clock text that importJson refuses', (c) => {
    const refused = [
      `${T0},${2n ** 63n},peer-r`,
      `${T0},${2n ** 64n - 1n},peer-r`,
      `${T0},-1,peer-r`,
      `${T0},1.5,peer-r`,
      `${2n ** 63n},0,peer-r`,
      '-1,0,peer-r',
      `${T0}.5,0,peer-r`,
    ];
    for (const clockText of refused) {
      const flock = c.replica('peer-a');
      let threw = null;
      try {
        flock.importJson(bundleWithClock(Flock, clockText));
      } catch (error) {
        threw = errorText(error);
      }
      c.note({ event: 'importJson', clockText, threw, entry: observe(flock, ['seed']) });
    }
  });
}

module.exports = { addLimitsCases };
