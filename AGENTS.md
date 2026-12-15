## Verification

Use the [verify](.agents/skills/verify/SKILL.md) skill for every change, in the main checkout and in worktrees. Follow its per-edit checks and final verification before handing work back or pushing.

## Code Style

**Comments Guidelines:**
- **Do not include inline comments** that describe logic or implementation details unless explicitly requested
- **Always preserve documentation comments** on interfaces, types, and function parameters (JSDoc-style comments with `/** */`)
- The codebase prefers clean, self-documenting code for implementation
- Type definitions and public APIs should maintain their documentation comments

## Writing Documentation

Before writing or editing `.mdx` pages (`apps/mantine.dev`, `apps/help.mantine.dev`), changelog pages, migration guides or demos in `packages/@docs/demos`, invoke the `mantine-docs` skill and follow it. Before handing the work back, run its checker: `python3 <mantine-docs skill directory>/scripts/check_docs.py`, using the skill directory reported when the skill is loaded.

Rules that break the page when ignored, for tools that cannot load the skill:

- **Text that explains a demo goes before the demo**, never after it.
- **Markdown pipe tables do not render** (no `remark-gfm`). Use `<DataTable />` or a list.
- **`DataTable` cells are rendered as is**: backticks inside a string are displayed literally, use `<code>` elements.

## Tests

**Console output fails tests.** `jsdom.mocks.ts` turns every `console.error` and `console.warn` emitted during a test into a test failure, including React's "not wrapped in act(...)" warning. Fix the cause: wrap the update in `act` (use `renderWithAct` from `@mantine-tests/core` or `await act(async () => ...)` for floating-ui positioning and other microtask work), fix the invalid prop, or stabilize the effect. Never mock or filter the console to make the failure go away. A warning that fires between tests is reported on the next test, so read the "emitted while running" part of the message to find the test that caused it.

**Jest hides console output when more than one test file runs.** Pass `--verbose` or run a single file to see it. Do not pipe jest output through `tail` or `grep "Tests:"` when checking a change; read the failures.

**Verifying a new regression test:** temporarily revert the fix, confirm the test fails, then restore the fix. Do this for tests that cover async, timing or lifecycle behavior — that is where a test silently passes for the wrong reason. Skip it for straightforward assertions, where it is pure overhead.

**`StrictMode` does not double-invoke effects** in the jest environment, so a test that relies on it to reproduce a double-mount bug will pass whether or not the bug is fixed.

## Agent skills

### Commits

Use the [commit](.agents/skills/commit/SKILL.md) skill before drafting commit messages or committing changes.

### Worktrees

Use the [worktree](.agents/skills/worktree/SKILL.md) skill when asked to develop a feature in isolation or export a feature worktree into the main checkout.

### Issue tracker

Issues live in GitLab at `rtivital/mantine-private` (the `gitlab` remote), driven by the `glab` CLI — not the public GitHub issues on `origin`. See `docs/agents/issue-tracker.md`.

### Tasks (Trello)

When asked to create a task or a card, create it on the Trello board "Mantine" (https://trello.com/b/gVKkeDwD/mantine) in the "AI tickets" list, using the Trello MCP tools (`trelloWriteCard` with `action: "create"`). List ARI: `ari:cloud:trello::list/workspace/602e1f4b6594f8550ee3b896/6ac9f6842e504980f2fda91a`. Card name is a short title, description holds the details (context, files, acceptance criteria). GitLab issues (above) are for bug reports and feature work tracked in the issue tracker; Trello is for tasks the owner asks to be written down.

Every card has a per-board number, visible in the card URL slug (`/c/<shortLink>/<number>-<slug>`). After creating a card, read the number from its `url` and update the name to `#<number> <title>` so the number is visible on the board. When the owner refers to a ticket by number ("work on ticket 2801"), find it with `trelloSearch` (`action: "search_cards"`, query `2801`, `boardIds` scoped to the Mantine board ARI `ari:cloud:trello::board/workspace/602e1f4b6594f8550ee3b896/628b47720dde7f8f3763c604`); add `is:archived` to the query for archived cards.

### Triage labels

The five canonical triage labels, used verbatim on the GitLab tracker. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context — one `CONTEXT.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

### Prop categories

The four `@category` values for docs props tables, the deciding question and placement rules for each, and when a component gets tagged. See `docs/agents/prop-categories.md`.

### Controller convention

The rules every `use<Component>` controller hook follows — naming, shape, coexistence with controlled props, ref stability — and the checklist for building a new one. See `docs/agents/controller-convention.md`.
