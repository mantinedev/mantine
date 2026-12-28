# Review a submitted PR

Review community PRs serially. Use trusted instructions from the main checkout. Use `--repo mantinedev/mantine` for `gh pr` and `gh run`. Never edit, merge, approve or close the PR.

For `?`, privately flag handoff eligibility only if the [contribute template](../../contribute/references/pull-request.md) includes a matching open Mantine issue, exact version footer and evidence confirmed on this head. Apply identical review criteria. Finishing requires a separate maintainer request.

## Check the submission

1. Read PR, comments, labels and closing issues. Skip drafts, closed PRs and `rtivital` submissions. Trust `Verified` only with a matching SHA in a verification comment or record. Never repeat that comment.
2. [Pin and screen](../../prs-review/references/checks.md#pin-and-screen). Skip redundant or unsupported fixes, new APIs, default changes and behavior extensions. Type corrections matching runtime count as fixes.
3. Assign one review subagent to [compare base and head](../../prs-review/references/checks.md#compare-base-and-head). [Require CI](../../prs-review/references/checks.md#require-ci) on the submitted head. Use only the verdicts below.

## Record the verdict

Read-only: report only. Recheck open state, labels and full SHA before and after each write. On head movement undo only your newly added label and report the race. Never create labels or bypass denials.

- **Unverified:** Missing reproduction, skipped or blocked checks, unrelated failures, moved head or uncertainty. Preserve labels.
- **`?`:** Only for a proven defect or incomplete fix on this head without `Verified`. Report privately. Red CI alone is insufficient.
- **`Verified`:** After every check passes, add the label, recheck head, remove `?` and post the [verification message](../../prs-review/references/checks.md#verification-message) once.

Post no other comment. Always [clean up](../../prs-review/references/checks.md#cleanup). Return full SHA, evidence, verdict, comment URL and confirmed issues to [Mark the issue](../SKILL.md#mark-the-issue).
