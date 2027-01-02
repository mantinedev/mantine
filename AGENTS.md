# Working on Mantine

Check `git status --short --untracked-files=all --no-renames` before editing. Track your own changes and use separate worktrees for concurrent tasks that touch the same files.

## Agent skills

- [contribute](.agents/skills/contribute/SKILL.md) – Verify and publish a community pull request from a fork.
- [verify](.agents/skills/verify/SKILL.md) – Check every change after edits and before handoff or push.
- [trello](.agents/skills/trello/SKILL.md) – Track work in Trello. Find, create, update or implement tickets.
- [worktree](.agents/skills/worktree/SKILL.md) – Develop a feature in isolation or export it to the main checkout on request.
- [write-documentation](.agents/skills/write-documentation/SKILL.md) – Follow before writing or reviewing docs, demos, changelogs or migration guides.
- [write-skill](.agents/skills/write-skill/SKILL.md) – Create or compact Mantine development skills and check that their workflows still work.
- [commit](.agents/skills/commit/SKILL.md) – Follow before drafting commit messages or committing changes.

## Reviews and releases

- [parallel-review](.agents/skills/parallel-review/SKILL.md) – When enabled, review this task’s diff once at final verification: Astra alone for documentation-only changes (including demos), all four reviewers otherwise.
- [cycle-review](.agents/skills/cycle-review/SKILL.md) – Review and fix a feature or package in rounds, starting in the browser.
- [screen-reader-validation](.agents/skills/screen-reader-validation/SKILL.md) – Validate component accessibility with WAI-ARIA, temporary stories and real Safari VoiceOver tests.
- [release-review](.agents/skills/release-review/SKILL.md) – Review a release branch against its base, test changed demos across browsers and fix confirmed regressions.
- [prs-review](.agents/skills/prs-review/SKILL.md) – Maintainers only: review unlabeled community PRs, repair eligible contributions and route feature requests.
- [resolve-issue](.agents/skills/resolve-issue/SKILL.md) – Maintainers only: review linked PRs or ship a fix when there is no PR.
- [merge-verified](.agents/skills/merge-verified/SKILL.md) – Plan or merge verified GitHub PRs into `master`.
- [new-release](.agents/skills/new-release/SKILL.md) – Start a minor or major release branch and changelog on GitHub.
- [sync-versions](.agents/skills/sync-versions/SKILL.md) – Update the versions list from published GitHub releases.
- [update-dependencies](.agents/skills/update-dependencies/SKILL.md) – Update workspace dependencies and GitHub Actions.

## Code style

- Use descriptive names that match the surrounding code.
- In demos and tests, name controllers `controller` and stores `store`. Access their methods and state without destructuring. Headless hooks can use descriptive names.
- Add inline implementation comments only when requested.
- Preserve JSDoc on public APIs, interfaces, types and function parameters.

## CSS

- Import `@mantine/core` styles before other Mantine package styles.
- Style inner elements with explicit classes or the Styles API. Avoid selectors like `.cardDetails span span`.
- Use `&[data-active]` for a modifier on the current element and `.wrapper[data-active] &` for a modifier on an ancestor.
- Use regular font weight for plain text in table cells. Preserve the default weight of components like `Badge`.
