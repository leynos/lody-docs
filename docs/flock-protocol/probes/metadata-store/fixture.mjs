/**
 * @file Choose the metadata patch for the null and clear controls.
 *
 * The room writer calls distinctionPatch once per numbered append.
 * This helper belongs to the synthetic metadata probes. It performs no
 * work on import. Run the corresponding probe to capture observations.
 */
export function distinctionPatch(title, index) {
  if (index === 1) return { title, clear: 1, kept: null };
  if (index === 2) return { title, clear: undefined, explicit: null };
  return { title };
}
