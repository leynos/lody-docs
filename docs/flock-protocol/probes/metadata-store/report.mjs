/**
 * @file Encode missing values and distinguish probe outcomes.
 *
 * Call report with a collector, predicate and optional output and pin checks.
 * This helper belongs to the synthetic metadata probes. It performs no
 * work on import. Run the corresponding probe to capture observations.
 */
import { dependencies } from './pins.mjs';
export const encode = (_, value) => (value === undefined ? { $undefined: true } : value);
export async function report(
  probe,
  run,
  check,
  {
    root = process.cwd(),
    io = { log: console.log, error: console.error },
    inspect = dependencies,
  } = {},
) {
  try {
    const packages = inspect(root);
    const results = JSON.parse(JSON.stringify(await run(), encode));
    const passed = check(results);
    io.log(JSON.stringify({ probe, node: process.version, packages, passed, results }, encode, 2));
    return passed ? 0 : 1;
  } catch (error) {
    io.error(error);
    return 2;
  }
}
