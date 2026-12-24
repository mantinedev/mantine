---
name: cycle-review
description: Use for an iterative readiness review of a Mantine package, feature or uncommitted change. Start in the browser and fix confirmed high and medium issues until a clean round.
---

# Review and fix in cycles

Stay on the current branch. Leave fixes uncommitted. Follow [verify](../verify/SKILL.md) throughout and [write-documentation](../write-documentation/SKILL.md) for docs or demos. From the root, use helpers in `.agents/skills/cycle-review/scripts/`.

## Establish the baseline

1. Create a temporary `<dir>` outside the checkout. Log branch, `git status`, existing edits and focused Jest results. Capture tracked and untracked work with `snapshot.sh <dir> baseline`.
2. Start Storybook. Run `resolve-component.sh <Name>` or `PORT=<port> scope-from-commits.sh <dir> <sha>…`. Include every implementation of the behavior. Record exclusions.
3. Match `stories.sh <prefix> --port <port>` against source. For large sets add `--demos --chunks <count> --out <dir>`. [Measure every story and exercise every demo](references/checks.md) before editing. Address browser findings first.

## Repeat until clean

1. **Freeze:** `snapshot.sh <dir> cycle-N`. Review full scope initially and for shared changes. Otherwise review `delta.sh <dir> cycle-<previous>` and affected callers.
2. **Review:** Give independent correctness, structure and Codex reviewers the [brief](references/checks.md#code-review), scope and prior decisions. Use `write-prompt.sh <dir> <name>` with a quoted heredoc to expand `STATEDIR`, then `codex exec -s read-only -o <result> - < <prompt>`. Substitute separate passes for unavailable reviewers and report gaps. Pause reviewers after two clean rounds until their area changes or final review.
3. **Triage:** Require a failing test or exact browser reproduction. Fix reachable high and medium issues, including pre-existing ones. Check recurring defects across implementations. Reconsider the approach if recent fixes caused most findings.
4. **Fix:** Assign up to eight related findings per agent with disjoint files. Keep moves and imports together. Rerun focused Jest and regression tests yourself. Compare status and baseline delta before handoff.
5. **Replay:** Remeasure affected stories under identical conditions. Investigate differences, fix and replay failures. Separate proven behavior-preserving refactors afterward.
6. **Report:** Build, typecheck, run `npm run test:esm-entrypoints` and stylelint for CSS. Log severity, fixes, checks and owner questions. Repeat for behavioral changes, including callback identity, dependencies or timing. Verified equivalent rewrites alone need no new round.

## Finish

Once no actionable high or medium issues remain, restore all reviewers for the full `baseline` delta. Repeat every browser check and demo interaction. Reopen for confirmed regressions.

Complete [full verification](../verify/SKILL.md#before-handoff-or-push), reusing current results. Report test and story counts, gaps, decisions and stop reason. Clean up only your artifacts and processes.

Save `<scope>-cycle-review-<Month>-<Year>.md` in `<dir>`. Keep prior decisions, continuous numbering, one to four lines per round and reasons for deferrals and dismissals. If `LLM_OUTPUT_REPO` names a separate repository, commit and push only the report under `mantine/review/` there instead. Return its path.
