/**
 * @file Classify contiguous scripted log coverage.
 *
 * Call statusOf for each position independently of raw vector maxima.
 * This helper belongs to the synthetic metadata probes. It performs no
 * work on import. Run the corresponding probe to capture observations.
 */
/** A decision for the synthetic contiguous log only. */
export function statusOf({ durable, applied, projected, end, cursor }, condition) {
  if (condition === 'protected') return 'unsupported';
  if (condition === 'expired' || cursor > durable) return 'blocked';
  if (condition === 'blocked') return 'blocked';
  if (condition !== 'online') return 'stale';
  return [durable, applied, projected].every((n) => n === end) ? 'complete' : 'partial';
}
