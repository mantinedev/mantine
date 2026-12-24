---
name: merge-verified
description: Use to plan or squash-merge Verified community PRs into Mantine master, thank contributors and rebuild the checkout.
---

# Merge verified PRs

Run from the main checkout with `gh`, `jq` and `scripts=.agents/skills/merge-verified/scripts`. Merge and thank contributors only when asked to merge.

## Plan

1. Check `gh auth status` and `gh repo view mantinedev/mantine --json viewerPermission`. Require write access, clean `master`, no unpublished commits and GitHub `origin` at `mantinedev/mantine`. On failure report blockers and allow preview only.
2. Save `"$scripts/list_verified.sh"` JSON outside the checkout. Treat `ready` as candidates. For each, match `headRefOid` to a maintainer verification comment or review record yourself; neither script checks this. Show verified heads oldest first with evidence and list skips, including missing or stale verification, with reasons.
3. For preview or `--dry-run`, run `DRY_RUN=1 "$scripts/merge_pr.sh" <number> <headRefOid>` per eligible PR. Stop without writes.

## Merge and check

Run `"$scripts/merge_pr.sh" <number> <headRefOid>` serially with each full planned SHA. It rechecks CI and eligibility, squash-merges that SHA using the first closing Mantine issue or PR number, then comments `Thanks!`.

- **0:** Record subject.
- **2:** Skip with reason. Never bypass checks.
- **3:** Already merged. Post `Thanks!` via `gh pr comment` only if missing.
- **Other:** Stop and inspect GitHub state.

After merging, follow [verify](../verify/SKILL.md) resource limits. Run `git pull --ff-only origin master`, `yarn install --immutable`, `npm run setup`, `npm run build`, `npm test`. Stop on failure. Report PR links, subjects, skips and check results.
