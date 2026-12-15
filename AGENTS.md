# Working on Mantine

## Agent skills

- [verify](.agents/skills/verify/SKILL.md) – Check every change after edits and before handoff or push.
- [trello](.agents/skills/trello/SKILL.md) – Find, create, update or implement tickets. Trello is the only work tracker.
- [worktree](.agents/skills/worktree/SKILL.md) – Develop a feature in isolation or export it to the main checkout on request.
- [write-documentation](.agents/skills/write-documentation/SKILL.md) – Follow before writing or reviewing docs, demos, changelogs or migration guides.
- [commit](.agents/skills/commit/SKILL.md) – Follow before drafting commit messages or committing changes.

## Code style

- Use descriptive names that match the surrounding code.
- In demos and tests, name controllers `controller` and stores `store`. Access their methods and state without destructuring. Headless hooks can use descriptive names.
- Add inline implementation comments only when requested.
- Preserve JSDoc on public APIs, interfaces, types and function parameters.

## CSS

- Import `@mantine/core` styles before other Mantine package styles.
- Style inner elements with explicit classes or the Styles API. Avoid selectors like `.cardDetails span span`.
- Use `&[data-active]` for a modifier on the current element and `.wrapper[data-active] &` for a modifier on an ancestor.
- Use regular font weight for plain text in table cells. Preserve the default weight of components like `Badge`.
