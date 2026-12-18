---
name: commit
description: Use before drafting commit messages or committing changes in Mantine.
---

# Mantine commits

Check `git status --short`, staged and unstaged diffs, and relevant untracked files. Keep each change with its tests. Split independent package, docs and tooling changes.

## Write the subject

Use `[area] Title: Message`. Always name the related component or hook in the title. Otherwise, name the subsystem when useful or write `[area] Message`. Start the message with a capitalized imperative verb and describe the result.

- **Packages:** Use the exact package name. These subjects become release notes.
  - `[@mantine/core] Button: Add theme focus styles`
  - `[@mantine/hooks] use-list-state: Add remove handler`
- **Docs and demos:** `[mantine.dev] Update report issues link`. Use the site's own scope for other apps, e.g. `[help.mantine.dev]`.
- **Repository tooling:** `[core] Fix documentation deployment script`.
- **Internal cleanup, tests only or fixes to unreleased code:** `[refactor] Menu: Simplify submenu state handling`.
- **Releases:** `[release] Version: X.Y.Z`.

Append the associated GitHub issue as `(#1234)`. Use the GitHub PR number only if there is no issue. Never use a Trello number here.

## Commit

Commit only when asked. Explicit [contribute](../contribute/SKILL.md) runs include verified changes for a fork PR. Explicit [resolve-issue](../resolve-issue/SKILL.md) runs include validated maintainer fixes. The [worktree](../worktree/SKILL.md) workflow uses scratch commits on `wt/<slug>`.

1. Complete [verification](../verify/SKILL.md).
2. Stage only the intended paths or hunks. Preserve unrelated staged work and review `git diff --cached`.
3. Commit without AI attribution. Report the hash and subject.
