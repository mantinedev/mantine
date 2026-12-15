---
name: verify
description: Use for every Mantine change in the main checkout or a worktree. Run focused checks after edits, verify UI behavior in a browser and complete final checks before handoff or push.
---

# Verify Mantine changes

Run from the checkout containing the changes. Run one heavy job at a time, including browser work. On macOS/Linux, prefix builds and code generation with `nice -n 10 env NODE_OPTIONS=--max-old-space-size=2048`.

## After each edit cycle

```bash
npx oxlint -c oxlint.config.mjs <changed-files>
npm run format:write:files <changed-files>
npm run jest -- <related-test-or-package> --maxWorkers=2 --workerIdleMemoryLimit=512MB
```

Use a test path or package like `@mantine/charts`. Follow the test rules in `AGENTS.md`: read failures in full, use `--verbose` for hidden output and fix warnings at their source. For timing and lifecycle regressions, confirm the test fails without the fix.

## Browser checks

- For UI changes, use Playwright MCP or Chrome DevTools MCP. Prefer Storybook for stories and demos. Run `npm run storybook:worktree` in either checkout for a private cache and use the printed URL (default port 2358).
- Exercise the affected interactions and edge cases, check the rendered result and browser console, and verify keyboard, focus or responsive behavior when relevant.
- Start a website only to verify site-specific behavior. Sites consume built packages: build after the last package change and generate missing docs data with `npm run docs:docgen` if needed. Run `npx next dev -p <free-port>` from the relevant `apps/<site>` directory.
- Avoid ports 2356, 7545 and 7546. Confirm the server belongs to this checkout. Close only your tabs and stop only servers you started, checking the PID and working directory first.

## Before handoff or push

1. Run `npm run build` once at the end, even for multiple commits. Reuse an up-to-date build from website verification.
2. Run `npm run stylelint` for style changes, `npm run syncpack` for dependency changes and the `mantine-docs` checker for docs or demos.
3. For full verification, run `npm run typecheck` after building. It checks packages, scripts and all four sites sequentially, with per-project caches, lower local priority and a 2 GiB Node heap per compiler. Skip it during routine local validation.
4. Check `command -v codex`. If available, run `/codex-code-review` or `codex review --uncommitted` to review the changes before committing. Address confirmed findings and rerun affected checks.

Report checks and browser scenarios actually completed, including failures and coverage gaps.
