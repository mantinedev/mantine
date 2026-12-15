---
name: merge-verified
description: Use to plan or squash-merge Verified community PRs into Mantine master, thank contributors and rebuild the checkout.
---

# Merge verified PRs

Run from the main checkout. Use `gh` for `mantinedev/mantine` and `jq` for the plan. A request to merge authorizes the merges and thank-you comments. For a preview or `--dry-run`, perform only read-only checks and show the plan.

## Plan

1. Check `gh auth status` and `gh repo view mantinedev/mantine --json viewerPermission`. Require write access, a clean main checkout on `master` and a GitHub `origin` pointing to `mantinedev/mantine`. Check that local `master` has no unpublished commits. Report blockers and proceed only with a preview if any check fails.
2. Run `.agents/skills/merge-verified/scripts/list_verified.sh`. Save the JSON outside the checkout. Show `ready` oldest first and `skipped` with reasons. Match each ready head to its verification comment or review record. Skip moved or unconfirmed heads.
3. For a preview, run `DRY_RUN=1 .agents/skills/merge-verified/scripts/merge_pr.sh <number> <headRefOid>` for each ready PR and stop.

## Merge and check

Run `.agents/skills/merge-verified/scripts/merge_pr.sh <number> <headRefOid>` one at a time with the full SHA from the plan. It rechecks eligibility and CI, pins the squash merge to that SHA and comments `Thanks!`. The subject uses the first linked closing issue in Mantine, falling back to the PR number.

- **Exit 0:** Record the merged subject.
- **Exit 2:** Record the reason and continue. Never bypass a failed check.
- **Exit 3:** The merge succeeded. Check for an existing thank-you before posting `Thanks!` once with `gh pr comment`.
- **Other errors:** Stop and check the actual GitHub state before reporting.

After merging, run `git pull --ff-only origin master`, `yarn install --immutable`, `npm run setup`, `npm run build` and `npm test` in order. Follow [verify](../verify/SKILL.md) for resource limits. Stop at the first failure. Report linked PRs, subjects, skips, failures and local check results.
