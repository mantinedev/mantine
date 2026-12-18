---
name: worktree
description: Use when asked to develop Mantine features in isolation or in parallel, or to export a feature worktree.
---

# Mantine worktrees

Use one worktree per feature. Run both helpers from the main checkout. Resume existing worktrees at the requested step.

## Create

Confirm the target with `git branch --show-current`. Announce a short kebab-case slug.

```bash
.agents/skills/worktree/scripts/new-worktree.sh <slug>
```

Work only in `.worktrees/<slug>` on `wt/<slug>` from committed `HEAD`. Workspace packages and caches are private; `.docgen` is copied if available. Third-party dependencies are shared. **Never run Yarn, install or rebuild `node_modules` there.** Ask for missing dependencies in the main checkout before recreating.

## Implement and report

1. Follow the worktree's `AGENTS.md` and [docs rules](../write-documentation/SKILL.md). Keep registry edits minimal and sorted. Reserve changelog edits for export.
2. [Verify](../verify/SKILL.md) and [commit](../commit/SKILL.md) on `wt/<slug>`. Confirm clean status.
3. Report path, branch, commit, changes, defaults, checks, browser results and follow-ups. Draft the changelog MDX with demo names in chat. Wait for an export request.

## Export on request

Require Git 2.38+, a clean worktree and the original base in the main branch's history.

```bash
.agents/skills/worktree/scripts/export-worktree.sh <slug>
```

- **Applied:** The three-way merge stays unstaged. Add the agreed changelog entry unstaged. Report `git status --short` and confirm worktree removal and branch retention.
- **Blocked or conflicted:** Keep the worktree. Inspect main checkout overlaps or conflicts.
- **Applied but cleanup failed:** Inspect before retrying removal. Never re-export.
