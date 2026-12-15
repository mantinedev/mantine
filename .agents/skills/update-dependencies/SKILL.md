---
name: update-dependencies
description: Use for Mantine dependency maintenance, minor and patch package upgrades, GitHub Actions updates or a dependency update report.
---

# Update Mantine dependencies

Check `git status`, the root `package.json`, Yarn workspaces and `.syncpackrc.mjs`. Respect narrower requests such as “actions only”. Keep unrelated edits intact.

## Workspace packages

1. Run `npx npm-check-updates --target minor -u --deep` from the root. Exclude installed packages, generated output and other worktrees from the scan. Review all manifest changes; preserve workspace links, peer compatibility and intentional pins.
2. Run `npm run syncpack:fix`, `npm run syncpack:format` and `yarn install`. Resolve remaining mismatches and review `yarn.lock`.
3. Run `npx npm-check-updates --deep` without `-u` to list outstanding major upgrades for the report. Leave them uninstalled.

## GitHub Actions

Check every remote `uses:` in `.github/workflows/`, including references with subpaths. Skip local actions and Docker images.

- Find the latest stable release with `gh api repos/<owner>/<repo>/releases/latest --jq .tag_name`. If needed, use the highest stable tag from `git ls-remote --tags`. Include major upgrades and check migration requirements.
- Keep each action's path and pin style. Confirm major tags exist. For SHA pins, resolve the release tag to its commit, dereferencing annotated tags, and update the version comment.

## Verify and report

Follow [verify](../verify/SKILL.md). Build before `npm test`, which includes syncpack, typecheck, lint, formatting, docs links and Jest. Reuse those results. Make minimal compatibility fixes and rerun affected checks. Report upgrades requiring a larger refactor.

List package and action versions before and after, validation results, fixes, blockers and deferred majors. Name the report `YYYY-month-DD-dependencies-update.md` with the lowercase month name.

If `LLM_OUTPUT_REPO` points to a separate report repository, save under `mantine/dependencies/` and commit and push only the report there. Otherwise keep it in a temporary directory. Return its path.

Only [commit](../commit/SKILL.md) Mantine changes when requested and checks pass. Separate package and lockfile updates from workflow changes.
