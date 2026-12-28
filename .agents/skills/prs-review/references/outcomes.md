# PR outcomes

## Draft PRs

Follow the [write guards](../SKILL.md#snapshot-the-queue). Require an open draft before each write. Check the full PR thread and reuse this comment or post it once with `gh pr comment <number> --body-file <file>`:

> Thanks for submitting the PR! We currently do not accept PRs in draft state. To contribute to the library open PR in a regular state once it is ready for review. Please use contribute skill with your agent.

Confirm the comment URL, then run `gh pr close <number>` and confirm closure. Leave labels, branches and issues untouched. Skip further review and CI.

## Blocked reviews

Use `?` on open, unlabeled PRs for fixes already on the target branch, conflicting targets, incomplete evidence, unavailable checks, unrelated failures or blocked repairs. This requests maintainer review. Leave issues and branches untouched.

1. Follow the [write guards](../SKILL.md#snapshot-the-queue). Confirm `?` exists and the blocker still applies before each write. For `UNKNOWN` after retries, allow only this comment and label while that status persists. Skip further checkout, repairs and CI.
2. Check the full PR thread. Reuse an existing comment covering the same blocker or post once with `gh pr comment <number> --repo mantinedev/mantine --body-file <file>`. Explain what was checked, what stopped verification and what needs clarification. For an existing fix, link the commit and give the observed result. For private screening stops, say only “This PR needs manual review by a maintainer.”
3. Confirm the comment URL, then run `gh pr edit <number> --repo mantinedev/mantine --add-label '?'`. Confirm the label and report both.

## Merge conflicts

On `CONFLICTING`, use `Merge conflict` instead of `?`. Confirm the label exists and recheck `CONFLICTING` before each write. Check the full PR thread. Reuse an existing conflict request or post once with `gh pr comment <number> --repo mantinedev/mantine --body-file <file>`:

> @author, please resolve the merge conflicts with `<target branch>` and push the update to this PR so we can review it. Thanks!

Confirm the comment URL, then run `gh pr edit <number> --repo mantinedev/mantine --add-label 'Merge conflict'`. Confirm and report the label and comment. Leave issues untouched. Skip further review, repairs and CI for the rest of this run.

## Feature requests

List each confirmed open feature issue for the maintainer to convert manually in GitHub. Leave issues untouched. Even without an issue, keep the PR open and add `Feature request` with `gh pr edit <number> --add-label 'Feature request'`. Skip checkout, bug verification, repairs and CI.

## Already fixed in an upcoming release

Require a PR targeting `master`, a bug reproduced there and a confirmed fix covering the entire PR on a newer GitHub `X.Y` branch. Before each write, require `gh api --hostname github.com "repos/mantinedev/mantine/branches/$release" --jq .commit.sha` to match the tested release SHA. Stop on drift. For partial coverage, [mark blocked](#blocked-reviews).

Post once with `gh pr comment <number> --body-file <file>`. Confirm the comment, run `gh pr close <number>` and confirm closure. Keep the branch and leave issues untouched. Skip labels, repairs and CI.

> @author, thanks for the fix! I reproduced <bug> on `master`, but it's already fixed on [<X.Y>](https://github.com/mantinedev/mantine/tree/<X.Y>). At [<short SHA>](https://github.com/mantinedev/mantine/commit/<SHA>), <steps> produced <expected result>. I'm closing this PR because a separate fix on `master` isn't needed.

## Close an invalid report

Require evidence that the reported behavior is not a bug and that faithful attempts on the trusted base failed to reproduce it. Check the reported version, environment, later comments and relevant variations. Missing steps, a broken sandbox, an already fixed bug or different results across versions are inconclusive. Recheck both threads for new evidence. Never close a PR that also fixes a valid issue.

Comment on **both** the issue and PR with the expected behavior, tested version and SHA, exact setup, steps, variations, observed results and why the report is invalid. End with “If you can reproduce this, please open a new issue with a minimal reproduction.” Use `gh pr comment` and `gh issue comment` with `--body-file`. Confirm both comments before `gh pr close <number>` and `gh issue close <issue> --reason 'not planned'`. Confirm both closed. Keep the branch. For standalone PRs perform only the PR steps.

## Repair or request changes

Require a specific failure attributable to the submitted head. Compare the actual PR body with the [contribute template](../../contribute/references/pull-request.md): completed sections with concrete evidence, matching open issue on a `Fixes` or `Refs` line and exact version footer. A mention or copied footer alone is insufficient.

- **Not prepared with `contribute`:** Comment once addressing `@author`, explaining the failure and expected result. Ask them to complete and update this PR with the [Mantine `contribute` skill](https://mantine.dev/contribute/#contribute-with-a-coding-agent), including reproduction and regression checks. Then `gh pr edit <number> --add-label 'Changes requested'`. Leave the branch and issue alone.
- **Prepared with `contribute`:** Complete the existing PR as follows. On `CONFLICTING` from either helper invocation, [request conflict resolution](#merge-conflicts). Missing fork edit permission or failed preflight [blocks the repair](#blocked-reviews). Never relabel a blocked repair as author work.

1. From the main checkout run `.agents/skills/prs-review/scripts/repair.sh <number> <issue> "$BASE_REF" "$HEAD_SHA" "$fork:$branch"` using the snapshot's target branch, fork and head branch. This only checks eligibility and the remote tip.
2. In the clean review worktree check out that PR branch locally with `git switch -c "pr-review/$number" "$HEAD_SHA"`. Make the smallest correction and cover the demonstrated failure. Follow [documentation rules](../../write-documentation/SKILL.md) where relevant. Replay the original and nearby cases. Review the full diff against base, [verify](../../verify/SKILL.md), then [commit](../../commit/SKILL.md) only the validated correction.
3. Record the full `FIX_SHA`. Recheck the body, issue and committed diff against what passed. Run the same helper from the main checkout with `--push "$FIX_SHA"` appended. It permits one direct child of the expected remote tip only. If publication is uncertain, preserve the worktree and check GitHub before doing anything else.
4. Set `HEAD_SHA` to the confirmed new tip. [Require CI](checks.md#require-ci) there. Fix any attributable failures on the same local branch, repeating the gates with the new parent. Never verify a stale or failing revision.

## Verify the final head

After local checks and CI pass on the same full SHA, post the exact [verification message](checks.md#verification-message) with `gh pr comment <number> --body-file <file>`. For repairs, append a short list of specific changes you pushed and their regression results to that same comment. Confirm the comment before `gh pr edit <number> --add-label Verified`.

Recheck `Verified`, the full head and `baseRefName`. Only for PRs targeting `master`, [mark each confirmed open issue](../../resolve-issue/SKILL.md#mark-the-issue) `Fixed in patch`. Leave the PR open.
