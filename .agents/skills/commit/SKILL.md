---
name: commit
description: Use before committing changes or drafting commit messages in the Mantine repository. Group related changes and write subjects for the generated changelog.
---

# Mantine commits

Inspect `git status --short`, staged and unstaged diffs, and relevant untracked files. Keep each change with its tests. Split independent package, docs and tooling changes.

Write `[area] Title: Message`. If the change relates to a component or hook, always use its name as the title. Otherwise, name the subsystem when useful or write `[area] Message`. Start the message with a capitalized imperative verb and describe the result.

- **Packages:** Use the exact package name, e.g. `[@mantine/core] Button: Add theme focus styles` or `[@mantine/hooks] use-list-state: Add remove handler`. These subjects become release notes.
- **Docs and demos:** `[mantine.dev] Update report issues link`. Use the site's own scope for other apps, e.g. `[help.mantine.dev]`.
- **Repository tooling:** `[core] Fix documentation deployment script`. Use `[@mantine/core]` for the component library.
- **Internal cleanup, test-only changes and fixes to unreleased code:** `[refactor] Menu: Simplify submenu state handling`.

Append the associated GitHub issue number as `(#1234)`. Use the GitHub PR number only if there is no associated issue. Reserve `[release] Version: X.Y.Z` for releases.

Commit only when asked or when the `worktree` skill requires a scratch commit on `wt/<slug>`. Follow [verify](../verify/SKILL.md), stage only the intended paths or hunks, and review `git diff --cached`. Preserve unrelated staged work. Omit AI attribution. Report the commit hash and subject.
