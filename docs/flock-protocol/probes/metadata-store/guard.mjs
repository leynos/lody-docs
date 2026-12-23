/**
 * @file Block and record repository mutations in the scripted reader.
 *
 * Both observer and replay use forbidden. The control checks detection.
 * This helper belongs to the synthetic metadata probes. It performs no
 * work on import. Run the corresponding probe to capture observations.
 */
export const forbidden = Object.freeze([
  'restoreDoc',
  'upsertDocMeta',
  'deleteDoc',
  'joinMetaRoom',
  'openFlockDoc',
]);
export function guard(repo, attempts) {
  for (const method of forbidden) {
    repo[method] = () => {
      attempts.push(method);
      throw new Error('prohibited observer call');
    };
  }
}
export async function controlWrite(LoroRepo) {
  const control = await LoroRepo.create({});
  const detected = [];
  guard(control, detected);
  try {
    await control.restoreDoc('machine-deleted');
  } catch (error) {
    if (error.message !== 'prohibited observer call') throw error;
  } finally {
    await control.destroy();
  }
  return detected;
}
