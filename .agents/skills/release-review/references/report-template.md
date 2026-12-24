# Release report

Keep one `mantine/<version>-release-review.md` per release. If `LLM_OUTPUT_REPO` points to a separate report repository, use it. Otherwise use a temporary directory and return its path. Read existing reports before reviewing. Append rounds and continue finding numbers across rounds.

## Round N — date

- **Scope:** Branch, frozen SHA, merge-base, change counts, prior round and uncovered areas.
- **Checks:** Commands and results. For each engine, record version, viewport, demo count, interaction method and failures. Save sweep reports under `mantine/<version>-release-review-browser/round-N/`.
- **Findings:** `N. P1/P2/P3 · lens or browser · file:line · input → expected vs actual · evidence on base and release`. P1 breaks normal supported use. P2 affects a less common path, API or accessibility. P3 has low impact.
- **Checked and clean:** Specific combinations and story IDs with observed results.
- **Dismissed:** Rejected claims and why. List pre-existing behavior separately.
- **Resolution:** Link each fix to a finding. Explain why the old code failed and how the change fixes it. Record failing-before and passing-after evidence, deferred work and maintainer decisions.
- **Reversals:** Earlier rationale and evidence for changing it. Identify findings caused by earlier fixes. State the stop decision.

In a configured report repository, commit and push only this round's report files. Preserve unrelated work. Report storage failures and the local path. Leave Mantine changes uncommitted.
