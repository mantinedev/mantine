---
name: release-review
description: Use for a pre-release or follow-up review of a Mantine release branch against its base. Check changed demos across browsers, fix confirmed release regressions and carry decisions across rounds.
---

# Review a Mantine release

Leave fixes uncommitted. Use [cycle-review](../cycle-review/SKILL.md) for a single feature or package.

## Freeze the scope

From the root, substitute the requested base for `master`:

```bash
scripts="$PWD/.agents/skills/release-review/scripts"
"$scripts/scope.sh" master
```

Record full head and merge-base SHAs. Set `base` to the merge-base SHA. For dirty checkouts agree on scope or isolate committed HEAD in a worktree. Never stash.

Read the [report](references/report-template.md) and `"$scripts/prior-decisions.sh" --base "$base" --all`. Carry forward checked and dismissed items unless inputs changed. Record missing history.

Follow [verify](../verify/SKILL.md). Run `npm run build` and `npm test` on the frozen head. Compare warnings and failures with the base.

## Review before editing

1. Assign each of six [review lenses](references/lenses.md) to a read-only subagent with the brief, same SHAs, scope and prior decisions. Cross-check independently. Substitute separate passes for unavailable reviewers and report gaps.
2. [Test changed demos](references/browser-validation.md). Record uncovered stories and engines.
3. Check full source and replay identical supported inputs on base and release. Separate pre-existing bugs from regressions. Explain dismissals. Stop and rescope if HEAD moves.

## Fix and verify

1. Check `"$scripts/prior-decisions.sh" --base "$base" <file> [exact-text]`. Before reversing a `[REVIEW FIX]`, read its commit and report. Explain prior rationale and new evidence.
2. Fix confirmed regressions only. Prove behavioral tests fail before and pass after. Replay browser failures in the original engine. Defer feature and release decisions to the maintainer.
3. Repeat build and `npm test` after fixes. Complete [full verification](../verify/SKILL.md#before-handoff-or-push), reusing results on identical code.

Append results, remaining issues and stop decision. Stop when no P1 or P2 is independent of earlier fixes. After two consecutive rounds reversing decisions, recommend freezing the release.
