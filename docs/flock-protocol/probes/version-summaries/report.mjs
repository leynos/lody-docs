/**
 * @file The summary and exit status of a run of the version summaries probe.
 */

/** Add up one numeric field over a list of records. */
function total(records, field) {
  return records.reduce((sum, record) => sum + record[field], 0);
}

/**
 * Summarize a run.
 *
 * @param examples the played examples, each `{ id, title, steps }`
 * @param comparison the outcome of each seeded comparison
 */
function summarize(examples, comparison) {
  const steps = examples.flatMap((example) => example.steps);
  return {
    examples: examples.length,
    exampleSteps: steps.length,
    exampleStepsDisagreeing: steps.filter((step) => !step.agrees).length,
    seeds: comparison.map((result) => result.seed),
    statesCompared: total(comparison, 'statesCompared'),
    statesWithDifferingSummaries: total(comparison, 'statesWithDifferingSummaries'),
    comparisonDisagreements: total(comparison, 'disagreementCount'),
  };
}

/**
 * The exit status for a summary: 1 when any example step or any compared
 * state disagrees, and 0 otherwise.
 */
function exitStatus(summary) {
  return summary.exampleStepsDisagreeing + summary.comparisonDisagreements > 0 ? 1 : 0;
}

export { exitStatus, summarize };
