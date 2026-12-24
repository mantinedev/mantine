---
name: parallel-review
description: Use when finalizing Mantine changes through verify with mantine.parallelReview enabled locally. Skip intermediate edits and review-only sessions.
---

# Parallel final review

Run once per task in the edited checkout, after checks and before the first final commit or handoff. Reuse the results for follow-up fixes, commits and pushes. Never start reviews from a reviewer.

Opt-in is per clone, shared by linked worktrees. Only on request, set `git config --local mantine.parallelReview true` or disable with `git config --local --unset mantine.parallelReview`.

```bash
python3 .agents/skills/parallel-review/scripts/review.py
```

Run from the repository root. Keep the checkout still until all reviewers finish. Codex Astra (primary) reviews staged, unstaged and untracked changes. Three reviewers inspect a shared diff in parallel without tools: Claude Sonnet (GitHub Copilot), Kimi and DeepSeek Flash (both OpenCode Go).

Use `--dry-run` to see the latest matching models. DeepSeek V4.1 Flash uses the [review variant](../../../.opencode/opencode.json) with reasoning off, a 1,600-token output limit and up to five findings. Don't switch providers on failure. Exit 1 means incomplete coverage, including a skip for changed environment or `.npmrc` files.

As the implementation model, merge duplicate findings, attribute them to reviewers and summarize by severity. Check each against the code and requested behavior, including disagreements and single-reviewer findings. Fix confirmed in-scope issues yourself and rerun affected [checks](../verify/SKILL.md) without restarting review. Report fixes, unresolved issues and any skipped, failed or incomplete reviews. Partial coverage is not a clean result.
