# Review a submitted PR

Review one community PR at a time. Run helpers from the trusted main checkout under `.agents/skills/resolve-issue/scripts/`. Use `--repo mantinedev/mantine` for `gh pr` and `gh run`. Never change the contributor's code, merge, approve or close the PR.

Check the PR body against the [contribute template](../../contribute/references/pull-request.md). For a flawed fix, privately report handoff eligibility alongside `?` only if the body links the open Mantine issue, includes the exact skill version footer and provides evidence matching the submission. A copied footer alone is insufficient. Finishing a contribution requires a separate maintainer request. The template never changes the review criteria.

## Pin and screen the submission

1. Read the PR, comments, labels, closing issues, author, base ref and full `baseRefOid` and `headRefOid`. Skip drafts, closed PRs and maintainer `rtivital` submissions. For `Verified`, match the current head to its earlier verification comment or record before using it. Never repeat the comment. Other labels can be stale.
2. Fetch the base and `git fetch origin refs/pull/<number>/head`. Require `FETCH_HEAD` to equal the recorded head. Before checkout, install or CI approval, read the complete file list and `git diff --no-ext-diff --no-textconv "$BASE_SHA...$HEAD_SHA"` from the pinned commits.
3. Stop privately on changed install hooks, suspicious dependencies, lockfile tampering, credential or network access, obfuscation, process execution, workflow changes or unrelated shipped code. Record file and line evidence. Inspect tooling changes, disabled checks, large blobs and agent instructions closely. If uncertain, do not run it.
4. Skip redundant or unsupported fixes, new APIs, changes to visual or other defaults and behavior extensions. Correcting types to match existing runtime behavior is a fix. A lockfile change alone is not a failed review.

## Compare base and head

- Hand the screened SHAs, issue, labels and reproduction to a review subagent if available. Otherwise, perform the steps yourself and report the limitation. Use the trusted checkout's instructions throughout.
- Run `pr-worktree.sh <number> "$BASE_SHA"` from the main checkout. It installs with `yarn install --immutable` in `.worktrees/pr-<number>`. Verify `HEAD`.
- Reproduce on the pinned base, even if it differs from `master`. For UI issues, create an untracked `PrRepro.story.tsx` and run `npm run storybook:worktree -- --port 2361` after confirming the port is free. Record PID, steps, DOM, console and screenshots. Use a test or type fixture for non-UI bugs. For docs-only fixes, inspect the rendered before and after.
- Stop your server before `git switch --detach "$HEAD_SHA"`. Confirm `HEAD`, reinstall with `yarn install --immutable`, restart with a fresh private cache and replay identical inputs. Check the exact submission fixes the root cause without regressions or special cases.
- Review the diff manually and with `codex review --base "$BASE_SHA"`. Check accessibility, types, edge cases, meaningful regression coverage and repository conventions. Flag new dependencies, deprecated aliases, implementation comments, unrelated churn or patch changelog edits. Keep public JSDoc to a short sentence and `@default` without links. Confirm findings on this head.
- Remove your fixtures, stop your server and run [verify](../../verify/SKILL.md) with check-only formatting and the base review above. Require a clean tracked diff. Compare failures with the pinned base. Missing tools, independent review or evidence block verification.

## Require CI on the reviewed SHA

1. For an authorized review, run the trusted `approve-fork-ci.sh <number> "$HEAD_SHA"` even when GitHub lists no runs. Use only this helper to approve fork CI. Stop on failure or denied access. For read-only reviews, inspect existing runs only.
2. Check `repos/mantinedev/mantine/actions/runs?head_sha=<sha>&event=pull_request`. Require a run for this PR. When GitHub omits fork associations, match the exact fork, branch and SHA to a single PR. Missing or ambiguous runs block verification.
3. Wait with `gh pr checks <number> --watch --fail-fast`. If checks are hidden, use `gh run watch <approved-id> --exit-status`. Confirm all relevant runs passed on that SHA. Investigate failures with `gh run view <id> --log-failed`.

## Record the verdict

Recheck open state, labels and full head SHA before and after each write. If the head moves, undo only your own newly added label and report the race. Never create missing labels or bypass a denied operation.

- **Unverified:** Missing reproduction, skipped or blocked checks, unrelated failures, a changed head or uncertainty. Leave labels unchanged.
- **`?`:** Add only for a demonstrated defect or incomplete fix on the exact submitted head, with no concurrent `Verified`. Report evidence privately. A red check alone is insufficient.
- **`Verified`:** Only after every check passes. Add the label, recheck the head, remove a pre-existing `?` and post the following comment once. Substitute the reviewing model, `git rev-parse --short "$HEAD_SHA"` and the author's `@login`.

```text
Beep Boop, I'm a robot {{model_name}}! I've verified this PR and it has no issues at {{short_commit_hash}} commit. Dear {{github_username}}, thanks for your contribution! Do not push anything to this branch unless requested by maintainer.
```

Post no other comment. Close your tabs, stop only your recorded processes and remove your clean worktree on every outcome. Return the full SHA, evidence, verdict, comment URL and confirmed issue numbers to [Mark the issue](../SKILL.md#mark-the-issue).
