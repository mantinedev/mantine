---
name: parallel-review
description: Use when finalizing Mantine changes through verify with mantine.parallelReview enabled locally. Skip intermediate edits and review-only sessions.
---

# Final review

Run once per task after checks, before the first final commit or handoff. Reuse results for fixes, commits and pushes. Never start reviews from a reviewer.

Opt-in is per clone, shared by linked worktrees. Only on request, set `git config --local mantine.parallelReview true` or disable with `git config --local --unset mantine.parallelReview`.

## Isolate the task

At the repository root, compare `git status --short --untracked-files=all --no-renames` with the starting state. Pass exact paths for this task’s staged, unstaged and untracked files, including both sides of renames.

```bash
python3 .agents/skills/parallel-review/scripts/review.py -- <task-file> ...
```

Omit paths only in an isolated checkout. Freeze reviewed files until review finishes. If unrelated edits share a file, reproduce only the task’s edits in a clean [worktree](../worktree/SKILL.md) or report incomplete coverage. Never stash, stage or revert others’ work.

## Reviewer selection

The script selects reviewers by [file path](scripts/review.py):

- **Documentation only:** one Codex Astra review covers Markdown, MDX, demos, examples, docs images and Styles API data.
- **Mixed, implementation or agent instructions:** Astra plus three parallel reviewers without tools: Claude Sonnet (GitHub Copilot), Kimi and DeepSeek Flash (OpenCode Go).

Use `--dry-run` to see the latest matching models. DeepSeek V4.1 Flash uses the [review variant](../../../.opencode/opencode.json) with reasoning off, a 1,600-token output limit and up to five findings. Don't switch providers on failure. Exit 1 means incomplete coverage, including a skip for environment or `.npmrc` files in scope.

Merge duplicates, attribute findings by reviewer and summarize by severity. Check each against the code and requested behavior, including disagreements and single-reviewer findings. Fix confirmed in-scope issues yourself and rerun affected [checks](../verify/SKILL.md) without restarting review. Report fixes, unresolved issues and skipped, failed or incomplete reviews. Partial coverage is not a clean result.
