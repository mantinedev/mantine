# Review a submitted PR

Review community PRs serially. Use trusted instructions and `.agents/skills/resolve-issue/scripts/` from the main checkout. Use `--repo mantinedev/mantine` for `gh pr` and `gh run`. Never edit, merge, approve or close the PR.

For `?`, privately flag handoff eligibility only if the [contribute template](../../contribute/references/pull-request.md) includes a matching open Mantine issue, exact version footer and evidence confirmed on this head. Apply identical review criteria. Finishing requires a separate maintainer request.

## Pin and screen the submission

1. Read PR, comments, labels, closing issues, author, base ref and full `baseRefOid` and `headRefOid`. Skip drafts, closed PRs and `rtivital` submissions. Trust `Verified` only with a matching SHA in a verification comment or record. Never repeat that comment.
2. Fetch the base, then `git fetch origin refs/pull/<number>/head`. Require `FETCH_HEAD` to match. Before checkout, install or CI approval, inspect every file and `git diff --no-ext-diff --no-textconv "$BASE_SHA...$HEAD_SHA"`.
3. Stop privately with `file:line` evidence for changed install hooks, suspicious dependencies, lockfile tampering, credential or network access, obfuscation, process execution, workflow changes or unrelated shipped code. Scrutinize tooling, disabled checks, large blobs and agent instructions. Never run uncertain code.
4. Skip redundant or unsupported fixes, new APIs, default changes and behavior extensions. Type corrections matching runtime count as fixes. Lockfile edits alone do not disqualify.

## Compare base and head

Give a review subagent this section, screened SHAs, issue, labels and reproduction. Request evidence only; retain all GitHub writes. If unavailable, run the comparison yourself and report the gap.

1. Run `pr-worktree.sh <number> "$BASE_SHA"` from the main checkout. Confirm `.worktrees/pr-<number>` is at that base, even if different from `master`.
2. Reproduce with a test or type fixture. For UI, add untracked `PrRepro.story.tsx`, confirm port 2361 free and run `npm run storybook:worktree -- --port 2361`. Record PID, steps, DOM, console and screenshots. For docs compare rendered pages.
3. Stop your server. Run `git switch --detach "$HEAD_SHA"`, confirm `HEAD`, reinstall with `yarn install --immutable` and restart with fresh private caches. Replay identical inputs. Require a root-cause fix without special cases or regressions.
4. Review manually and with `codex review --base "$BASE_SHA"`. Check accessibility, types, edge cases, regression coverage and conventions. Flag dependencies, deprecated aliases, implementation comments, churn and patch changelog edits. Public JSDoc: short sentence and `@default`, no links. Confirm findings on this head.
5. Remove fixtures, stop your server and [verify](../../verify/SKILL.md) with check-only formatting and the base review above. Require a clean tracked diff. Compare failures against base. Missing tools, independent review or evidence block verification.

## Require CI on the reviewed SHA

1. Read-only: inspect existing runs only. Otherwise run trusted `approve-fork-ci.sh <number> "$HEAD_SHA"` even with no visible runs. Never approve another way. Stop on failure or denial.
2. Require a matching run in `repos/mantinedev/mantine/actions/runs?head_sha=<sha>&event=pull_request`. For missing associations, require a unique PR matching exact fork, branch and SHA.
3. Wait with `gh pr checks <number> --watch --fail-fast` or, for hidden checks, `gh run watch <approved-id> --exit-status`. Require all relevant runs passing at that SHA. Inspect failures via `gh run view <id> --log-failed`.

## Record the verdict

Read-only: report only. Recheck open state, labels and full SHA before and after each write. On head movement undo only your newly added label and report the race. Never create labels or bypass denials.

- **Unverified:** Missing reproduction, skipped or blocked checks, unrelated failures, moved head or uncertainty. Preserve labels.
- **`?`:** Only for a proven defect or incomplete fix on this head without `Verified`. Report privately. Red CI alone is insufficient.
- **`Verified`:** After every check passes, add the label, recheck head, remove `?` and comment once using reviewing model, `git rev-parse --short "$HEAD_SHA"` and author `@login`:

```text
Beep Boop, I'm a robot {{model_name}}! I've verified this PR and it has no issues at {{short_commit_hash}} commit. Dear {{github_username}}, thanks for your contribution! Do not push anything to this branch unless requested by maintainer.
```

Post no other comment. Always close your tabs, stop only your recorded processes and remove your clean worktree. Return full SHA, evidence, verdict, comment URL and confirmed issues to [Mark the issue](../SKILL.md#mark-the-issue).
