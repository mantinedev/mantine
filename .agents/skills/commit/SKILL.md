---
name: commit
description: Use before drafting commit messages or committing changes in Mantine.
---

# Mantine commits

Inspect `git status --short`, staged and unstaged diffs and relevant untracked files. Split independent package, docs and tooling changes. Keep tests with their fix.

## Write the subject

Use `[area] Title: Message`. Always title component or hook changes with their name. Otherwise name a subsystem or use `[area] Message`. Start the message with a capitalized imperative verb describing the result.

- Release notes: exact package name, e.g. `[@mantine/hooks] use-list-state: Add remove handler (#1234)`.
- Docs and demos: `[mantine.dev]` or the relevant site.
- Tooling: `[core]`. Cleanup, tests alone or unreleased fixes: `[refactor]`.
- Releases only: `[release] Version: X.Y.Z`.

Append `(#1234)` for the GitHub issue, otherwise the PR if any. Never use Trello numbers.

## Commit

Drafting a message never authorizes a commit. Commit only when asked or as required by [contribute](../contribute/SKILL.md) fork PRs, [prs-review](../prs-review/SKILL.md) contributor-branch repairs, [resolve-issue](../resolve-issue/SKILL.md) maintainer fixes or [worktree](../worktree/SKILL.md) scratch commits on `wt/<slug>`.

[Verify](../verify/SKILL.md), stage only intended paths or hunks and review `git diff --cached`. Exclude and preserve unrelated staged work. Omit AI attribution. Report hash and subject.
