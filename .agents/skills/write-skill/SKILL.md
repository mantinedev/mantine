---
name: write-skill
description: Use to create, revise or compact Mantine development skills in .agents/skills, including their references and helpers.
---

# Write a development skill

Work in `.agents/skills/`. The public `skills/` catalog has a separate workflow.

## Define the behavior

Choose a real request, an edge case and a request that should stop or route elsewhere. Record the expected result and allowed writes for each. Check commands, paths and assumptions against the checkout.

- **Create:** Choose a distinct kebab-case name. Start `<name>/SKILL.md` with `---`, `name: <name>`, `description: Use when …` and `---` on separate lines. Describe what should trigger the skill. Link it from `AGENTS.md`. Run `ln -s ../../.agents/skills/<name> .claude/skills/<name>` from the root. Allow the folder and symlink in `.gitignore`.
- **Compact:** Run the checker below first. Read the skill, references, helpers and callers. Preserve triggers, command interfaces, authorization, stop conditions and exact output templates.

## Write the shortest reliable path

- Pair a decision with an observable check. Replace “verify keyboard support” with “press Escape once; only the top dialog closes.”
- Keep shared steps in one place. Link [verify](../verify/SKILL.md) instead of repeating commands. Load `references/` only for the branch that needs them.
- Keep examples that disambiguate a rule. Cut explanations the agent already knows. Give reviewers their scope, constraints and expected evidence.
- Put error-prone, repeatable operations in `scripts/`. Keep the decision to run them in the skill. Check `.gitignore` for new file types.

## Check the result

```bash
python3 .agents/skills/write-skill/scripts/check_skills.py
```

Compare entry and total Markdown words separately. Replay the same cases, using fixtures or dry runs for writes. Check actual outputs and side effects. Restore any lost constraint, even if that costs words. Follow [verify](../verify/SKILL.md) and report size changes, evidence and untested paths.
