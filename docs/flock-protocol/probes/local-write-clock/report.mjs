/**
 * @file The probe's report: how the recorded cases and the replay are counted,
 * the exit status those counts give, and the layout of the results file.
 *
 * This module loads nothing and performs no I/O, so it can be tested without
 * the package.
 */

/** Every recorded local write: the steps that carry a comparison with the rule. */
function recordedWrites(results) {
  return results.flatMap((entry) => entry.steps.filter((step) => 'agrees' in step));
}

/**
 * Every recorded expectation that is not a local write: the steps that carry
 * `holds`, which says whether what was observed is what the documents state.
 */
function recordedExpectations(results) {
  return results.flatMap((entry) => entry.steps.filter((step) => 'holds' in step));
}

/** Count the wall clock reads that a list of recorded writes made. */
function wallReadsOf(steps) {
  return steps.reduce((total, step) => total + step.wallReads, 0);
}

/**
 * Summarize a run.
 *
 * @param results the recorded cases, each `{ id, title, steps }`
 * @param replay the outcome of the seeded replay
 */
function summarize(results, replay) {
  const writes = recordedWrites(results);
  const timed = writes.filter((step) => step.now !== 'omitted');
  const untimed = writes.filter((step) => step.now === 'omitted');
  const expectations = recordedExpectations(results);
  return {
    cases: results.length,
    localWrites: writes.length,
    writesDisagreeingWithRule: writes.filter((step) => !step.agrees).length,
    writesWithExplicitTimestamp: timed.length,
    wallClockReadsByWritesWithExplicitTimestamp: wallReadsOf(timed),
    writesWithNoTimestamp: untimed.length,
    wallClockReadsByWritesWithNoTimestamp: wallReadsOf(untimed),
    replayDisagreements: replay.disagreements.length,
    otherExpectations: expectations.length,
    otherExpectationsNotHeld: expectations.filter((step) => !step.holds).length,
  };
}

/**
 * The exit status for a summary: 1 when any write or replayed operation
 * disagrees with the rule, or any other recorded expectation does not hold.
 */
function exitStatus(summary) {
  const failures =
    summary.writesDisagreeingWithRule +
    summary.replayDisagreements +
    summary.otherExpectationsNotHeld;
  return failures > 0 ? 1 : 0;
}

/** Render the results with one recorded step per line. */
function render(document) {
  const { cases, ...head } = document;
  const lines = ['{'];
  for (const [key, value] of Object.entries(head)) {
    lines.push(`  ${JSON.stringify(key)}: ${JSON.stringify(value)},`);
  }
  lines.push('  "cases": [');
  cases.forEach((entry, caseIndex) => {
    lines.push('    {');
    lines.push(`      "id": ${JSON.stringify(entry.id)},`);
    lines.push(`      "title": ${JSON.stringify(entry.title)},`);
    lines.push('      "steps": [');
    entry.steps.forEach((step, stepIndex) => {
      const comma = stepIndex === entry.steps.length - 1 ? '' : ',';
      lines.push(`        ${JSON.stringify(step)}${comma}`);
    });
    lines.push('      ]');
    lines.push(caseIndex === cases.length - 1 ? '    }' : '    },');
  });
  lines.push('  ]');
  lines.push('}');
  return `${lines.join('\n')}\n`;
}

export { exitStatus, render, summarize };
