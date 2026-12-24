---
name: update-dependencies
description: Use for Mantine dependency maintenance, minor and patch package upgrades, GitHub Actions updates or a dependency update report.
---

# Update Mantine dependencies

Check `git status`, root `package.json`, workspaces and `.syncpackrc.mjs`. Preserve unrelated edits. Run only requested sections.

## Workspace packages

1. From the root, run `npx npm-check-updates --target minor -u --deep`. Exclude installed packages, generated output and worktrees. Check manifests for intact workspace links, peers and intentional pins.
2. Run `npm run syncpack:fix`, `npm run syncpack:format` and `yarn install`. Resolve mismatches and inspect `yarn.lock`.
3. List deferred majors with `npx npm-check-updates --deep`. Never install them.

## GitHub Actions

Check every remote action in `.github/workflows/`, including subpaths. Skip local actions and Docker images.

- Include majors. Check migration notes for the latest stable release from `gh api repos/<owner>/<repo>/releases/latest --jq .tag_name` or highest stable `git ls-remote --tags` tag.
- Preserve path and pin style. Confirm major tags exist. For SHA pins, dereference annotated tags to commits and update version comments.

## Verify and report

[Verify](../verify/SKILL.md), then run `npm test` after building. Reuse results. Make minimal compatibility fixes, rerun affected checks and flag larger refactors.

Record old/new versions, checks, fixes, blockers and deferred majors in `YYYY-month-DD-dependencies-update.md` (lowercase month name).

Return the temporary report path. If `LLM_OUTPUT_REPO` names a separate repository, commit and push only the report there under `mantine/dependencies/` instead.

After checks pass, [commit](../commit/SKILL.md) Mantine changes only on request. Separate packages and lockfile from workflows.
