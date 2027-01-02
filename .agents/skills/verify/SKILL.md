---
name: verify
description: Use for every Mantine change in the main checkout or a worktree, after edits and before handoff or push.
---

# Verify Mantine changes

Use the edited checkout. Run heavy jobs serially, including browsers. On macOS/Linux prefix builds and code generation with `nice -n 10 env NODE_OPTIONS=--max-old-space-size=2048`.

## After each edit cycle

```bash
npx oxlint -c oxlint.config.mjs <changed-files>
npm run format:write:files <changed-files>
npm run jest -- <related-test-or-package> --maxWorkers=2 --workerIdleMemoryLimit=512MB
```

## Jest

- Read unfiltered Jest failures. Use one file or `--verbose` for hidden output.
- `jsdom.mocks.ts` fails on warnings and errors. Fix the source, never suppress it. Check “emitted while running” for late warnings. Await microtasks with `renderWithAct` from `@mantine-tests/core` or `await act(async () => ...)`.
- For async, timing and lifecycle regressions, prove failure without the fix and success with it. Reproduce remounts explicitly: Jest's `StrictMode` runs effects once.

## Browser checks

For UI changes, prefer headless Chrome. Use Playwright MCP or Chrome DevTools MCP with `--headless`. If headless mode is uncertain, use the checkout's Playwright with `chromium.launch({ channel: 'chrome', headless: true })`.

Exercise normal and edge cases. Inspect rendering and console output. Include keyboard, focus and responsive behavior when relevant.

- Prefer `npm run storybook:worktree` for stories and demos. Use the printed URL (default port 2358).
- For site-specific behavior, rebuild changed packages. Run `npm run docs:docgen` for missing data, then `npx next dev -p <free-port>` from `apps/<site>`.
- Avoid ports 2356, 7545 and 7546. Check PID and working directory before reusing or stopping servers. Close only your tabs and servers.

## Before handoff or push

1. Run `npm run build` once after final edits. Reuse current results across commits and site checks.
2. Styles: `npm run stylelint`. Dependencies: `npm run syncpack`. MDX or demos: [documentation checker](../write-documentation/SKILL.md#check-your-changes).
3. Full verification only: `npm run typecheck` after building. A passing `npm test` covers typecheck, syncpack and stylelint.
4. If `git config --local --bool --get mantine.parallelReview` prints `true`, follow [parallel-review](../parallel-review/SKILL.md) once before final commit or handoff, never during intermediate steps. Otherwise, if `command -v codex` succeeds, run `/codex-code-review` or `codex review --uncommitted` before committing. Fix confirmed findings and rerun affected checks.

Report actual checks, browser scenarios, failures and gaps.
