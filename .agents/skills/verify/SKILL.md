---
name: verify
description: Use for every Mantine change in the main checkout or a worktree, after edits and before handoff or push.
---

# Verify Mantine changes

Run checks in the checkout you edited. Run one heavy job at a time, including browser checks. On macOS and Linux, prefix builds and code generation with `nice -n 10 env NODE_OPTIONS=--max-old-space-size=2048`.

## After each edit cycle

```bash
npx oxlint -c oxlint.config.mjs <changed-files>
npm run format:write:files <changed-files>
npm run jest -- <related-test-or-package> --maxWorkers=2 --workerIdleMemoryLimit=512MB
```

## Jest

- **Read failures in full.** Run a single test file or pass `--verbose` to see hidden output. Do not filter the results with `tail` or `grep`.
- **Fix unexpected console output.** `jsdom.mocks.ts` fails tests on `console.warn` and `console.error`. Never suppress them. Check “emitted while running” because a late warning can fail the next test.
- **Wait for React updates.** For async positioning and other microtasks, use `renderWithAct` from `@mantine-tests/core` or `await act(async () => ...)`.
- **Prove async, timing and lifecycle regressions.** Confirm the test fails without the fix and passes with it. Skip this for simple assertions. Jest's `StrictMode` does not run effects twice, so reproduce remounts explicitly.

## Browser checks

For UI changes, use Playwright MCP or Chrome DevTools MCP. Test interactions and edge cases, inspect the rendered result and check the console. Cover keyboard, focus and responsive behavior when relevant.

- **Stories and demos:** Prefer `npm run storybook:worktree` in either checkout. Use the printed URL (default port 2358).
- **Site-specific behavior only:** Build after the last package change. Generate missing docs data with `npm run docs:docgen`. From `apps/<site>`, run `npx next dev -p <free-port>`.
- **Servers:** Avoid ports 2356, 7545 and 7546. Verify the checkout before reusing a server. Close only your tabs and stop only servers you started, checking the PID and working directory first.

## Before handoff or push

1. Run `npm run build` once at the end, even for multiple commits. Reuse an up-to-date build from website verification.
2. Run `npm run stylelint` for style changes, `npm run syncpack` for dependency changes and the [documentation checker](../write-documentation/SKILL.md#check-your-changes) for MDX or demos.
3. For full verification, run `npm run typecheck` after building. Skip it during routine local checks.
4. Check `command -v codex`. If available, run `/codex-code-review` or `codex review --uncommitted` before committing. Address confirmed findings and rerun affected checks.

Report checks and browser scenarios actually completed, including failures and coverage gaps.
