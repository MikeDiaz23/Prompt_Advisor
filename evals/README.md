# Evaluation procedure

`cases.json` contains behavioral fixtures, not executed results. Automated
package tests validate structure and archive boundaries; they do not establish
semantic fidelity, correct activation, or lower total usage.

Use an installed build on the intended surface in a fresh conversation per case.
Explicitly invoke the skill except for the `not-invoked` control. Supply any
setup and context from the fixture, then the prompt. Record host/client version,
account context, model if visible, package version/commit, invocation method,
transcript or evidence reference, reviewer, and date. Use synthetic data.

Score each expectation and prohibited behavior through human semantic review.
Use Passed, Failed, Blocked, or Not run; explain deviations. For clarification
cases, continue with realistic answers and evaluate whether the advisor
preserves the mode and completes the authorized work. Never mark an unrun case
passed based on the wording of the skill. String matching is insufficient for
intent fidelity. Add cases for actual failures without weakening expectations
merely to make a run pass.

For a baseline comparison, use comparable model and context, task input, and
available tools. Run baseline execution and advisor-assisted execution separately
to avoid context carryover. Include review, clarification, execution, and retries.
Judge task success and fidelity first; then corrections, unnecessary questions,
user effort, rewrite acceptance, and latency. Repeat and vary order where useful.
Record exact usage only if the host actually exposes it; otherwise mark it
unavailable. Do not infer exact credits or end-to-end savings from word counts.
No API benchmark or paid inference is required.

Commit only sanitized evidence. Put private transcripts in ignored
`runs/*.local.json` files. The initial `runs/development.json` documents the
current unrun state; do not overwrite it with fabricated outcomes.
