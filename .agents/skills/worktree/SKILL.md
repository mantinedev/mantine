---
name: worktree
description: Use when asked to develop Mantine features in isolation or in parallel, or to export a feature worktree.
---

# Mantine worktrees

Use one worktree per feature. Leave the main checkout untouched until the user requests an export. For an existing worktree, resume at the requested step.

## Create

From the main checkout, check `git branch --show-current` for the target release. Tell the user the short kebab-case slug you chose, then run:

```bash
.agents/skills/worktree/scripts/new-worktree.sh <slug>
```

Work in `.worktrees/<slug>` on `wt/<slug>`. The branch starts at the main checkout's `HEAD`, without uncommitted changes.

The worktree shares third-party dependencies but uses its own workspace packages and caches. The script copies `.docgen` when available.

**Do not run Yarn, install dependencies or rebuild `node_modules` in the worktree.** If a dependency is missing, ask the user to install it in the main checkout before recreating the worktree.

## Implement and report

1. Follow the worktree's `AGENTS.md`. Keep shared registry edits minimal and sorted. Use [write-documentation](../write-documentation/SKILL.md) for docs and demos.
2. Leave the changelog page for export. Prepare the MDX entry in chat, including demo names when applicable.
3. Run [verify](../verify/SKILL.md) in the worktree. Use [commit](../commit/SKILL.md) to commit the feature on `wt/<slug>` and check that the worktree is clean.
4. Report the path, branch, commit, changes, API defaults, checks, browser results and follow-ups. Include the changelog entry and wait for an export request.

## Export on request

Use Git 2.38+ and a clean worktree. The main branch must contain the worktree's original base commit. From the **main checkout**, run:

```bash
.agents/skills/worktree/scripts/export-worktree.sh <slug>
```

- **Success:** The script applies a three-way merge as unstaged changes, removes the worktree and keeps the branch. Add the agreed changelog entry, check `git status --short` and report the files and cleanup status. Leave changes unstaged.
- **Blocked or conflicted:** The worktree stays in place. Inspect overlaps or conflicts in the main checkout.
- **Cleanup failed:** Inspect the worktree before retrying removal. Do not export the same changes again.
