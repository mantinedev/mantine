---
name: cycle-review
description: Use for an iterative readiness review of a Mantine package, feature or uncommitted change. Start in the browser and fix confirmed high and medium issues until a clean round.
---

# Review and fix in cycles

Stay on the current branch. Leave fixes uncommitted. Follow [verify](../verify/SKILL.md) and [write-documentation](../write-documentation/SKILL.md) for docs and demos. Run helpers from `.agents/skills/cycle-review/scripts/` in the checkout root.

## Establish the baseline

1. Record the branch, `git status`, existing edits and focused Jest results. Create a temporary directory outside the checkout for decisions, measurements, a cycle log, deferred items and owner questions.
2. Map components with `resolve-component.sh <Name>` or a feature with `scope-from-commits.sh <directory> <sha>…`. Include every implementation of the same behavior, even outside those commits. Record exclusions.
3. Run `snapshot.sh <directory> baseline`. It captures tracked and untracked work with a temporary index.
4. Start Storybook. List stories with `stories.sh <prefix> --port <port>`. For large demo sets add `--demos --chunks <count> --out <directory>`. Check the list against the source. Follow the [browser and code checks](references/checks.md) for every story and demo before editing. Triage and fix browser findings first.

## Repeat until clean

1. **Freeze the source.** Run `snapshot.sh <directory> cycle-N`. Review everything in scope in round one. Later, use `delta.sh <directory> cycle-<previous>` and include affected callers. Widen to the whole scope for shared changes.
2. **Review independently.** Use read-only reviewers for correctness and structure, plus `codex exec -s read-only -o <result> - < <prompt>`. Give each reviewer the scope, prior decisions and checks. Use `write-prompt.sh <directory> <name>` with a quoted heredoc to expand `STATEDIR`. When independent review is unavailable, perform separate passes and report the gap. Pause a reviewer after two clean rounds until its area changes or the final review.
3. **Triage.** Require a failing test or exact browser reproduction for bugs. Fix reachable high and medium issues, including pre-existing ones. Record low-impact issues, rejected findings with reasons, and decisions for the owner. For recurring symptoms, check every implementation of the underlying rule. If the last fixes caused most findings, reconsider the approach first.
4. **Fix in small batches.** Assign up to eight related findings per agent with disjoint files. Give moves and all affected imports one owner. Verify fixes with regression tests and rerun focused Jest yourself. Compare `git status` and the delta to the baseline before each handoff.
5. **Remeasure.** Replay every affected story and compare the original measurements under identical conditions. Investigate unintended changes, then fix and replay failures. Do proven behavior-preserving refactors separately afterward. Changes to callback identity, dependencies or timing always need another review.
6. **Check and report the round.** Run the build, typecheck, `npm run test:esm-entrypoints` and stylelint for CSS changes. Summarize findings by severity, fixes, deferred decisions and check results. Repeat after any behavioral fix. A verified rename or equivalent rewrite alone does not restart the loop.

## Finish

When a round finds no actionable high or medium issues, bring back all reviewers for the full delta from `baseline`. Repeat the full browser sweep and demo interactions. Reopen the loop for confirmed regressions.

Complete [full verification](../verify/SKILL.md#before-handoff-or-push), reusing current results. Report test and story counts, remaining gaps, decisions and the stop condition. Clean up only your own artifacts and processes.

Save `<scope>-cycle-review-<Month>-<Year>.md`. Keep prior decisions, number items continuously and use one to four lines per round. Include deferred and dismissed findings with reasons.

If `LLM_OUTPUT_REPO` points to a separate report repository, save under `mantine/review/` and commit and push only the report there. Otherwise keep it in the temporary directory. Return its path.
