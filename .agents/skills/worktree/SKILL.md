---
name: worktree
description: Use when asked to develop a Mantine feature in isolation, work on features in parallel, or export a worktree as unstaged changes and remove it.
---

# Mantine worktrees

Use one worktree per feature. Leave the main checkout's files, index and branch alone until the user explicitly requests an export. For an existing worktree, resume at the requested step.

## Create

From the main checkout, read `AGENTS.md`, record `git branch --show-current` as the changelog version, and choose a short kebab-case slug. Tell the user the slug, then run:

```bash
.agents/skills/worktree/scripts/new-worktree.sh <slug>
```

Work in the printed `.worktrees/<slug>` directory on `wt/<slug>` from now on. The branch starts at the main checkout's `HEAD`, without uncommitted changes.

The script links third-party dependencies to the main checkout, resolves workspace packages inside the worktree, isolates caches and copies `apps/mantine.dev/src/.docgen` when available. Never run Yarn, install dependencies or rebuild `node_modules` by hand in the worktree. If a dependency is missing, ask the user to install it in the main checkout before recreating the worktree.

## Implement

- Follow the worktree's `AGENTS.md`. Keep shared registry edits minimal and in sort order. Register new demos with `renderDemo` in the corresponding `*.demos.story.tsx`.
- Leave `apps/mantine.dev/src/pages/changelog/<version>.mdx` for export. Prepare the entry in chat instead.
- Use [verify](../verify/SKILL.md) in this worktree throughout development and before committing.

## Commit and report

After the required checks and review, use the [commit](../commit/SKILL.md) skill to commit the feature on `wt/<slug>` so it can be exported. Verify the worktree is clean. Never commit in the main checkout as part of this workflow.

Report the path, branch, commit, changes and API defaults, checks and browser results, decisions and follow-ups. Include a ready-to-paste MDX changelog entry with demo names when applicable. Stop here until the user asks for export.

## Export only on request

From the **main checkout**, run:

```bash
.agents/skills/worktree/scripts/export-worktree.sh <slug>
```

Use Git 2.38+ and a clean `.worktrees/<slug>` on `wt/<slug>`. The main branch must contain the worktree's original base commit. The script checks for overlapping local files, applies a three-way merge as unstaged changes, then removes the worktree and keeps the branch.

A blocked or conflicted export leaves the worktree in place. Inspect any conflicts in the main checkout. If only cleanup failed, inspect the worktree instead of exporting again.

After export, add the agreed changelog entry in the main checkout, verify `git status --short` and report the files, any three-way merge and cleanup status. Leave the changes unstaged.
