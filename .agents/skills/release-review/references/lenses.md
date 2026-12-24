# Reviewer brief

Review `<merge-base>..<head>` read-only. Use the assigned lens, scope and prior decisions. Inspect unchanged callers too. Do not edit files, run heavy checks or manage processes.

Return `file:line`, severity, supported input, expected and actual result, evidence on both commits and a way to reproduce. Separate unconfirmed claims, coverage gaps and checked cases. Silence from a failed or rate-limited reviewer is not a clean result.

## 1. Feature interactions

Read the complete props, store and context. Pair each new feature with existing options that affect the same elements. State the expected outcome for each pair and trace it through rendering. Flag untested combinations separately.

For example, stacked notifications must keep the highest `priority` item visible. Check sorting against `limit`, hidden items against `autoClose`, and collapsed stacks against hover, position and custom rendering.

## 2. Correctness and lifecycle

Check cleanup, stale callbacks, ref access during render, prop changes and server rendering. Trigger a rerender, hide and reveal, then unmount. Look for leaked listeners, observers or timers. Prove memoization by comparing identities or consumer render counts across equivalent inputs.

## 3. Public API and types

Compile an existing consumer. Check removed exports, required fields, widened callback parameters, narrowed props, changed defaults and mismatches between runtime, refs, types and JSDoc. For major releases, distinguish documented migrations from unintended breaks.

Trace values past the last spread. Check consumer handlers, `mod`, `className`, `style`, `unstyled` and style props forwarded to DOM elements. Exercise both validation and rendering paths.

## 4. Test quality

Ignore the new prop or break the behavior: the test should fail. Change the implementation without changing behavior: it should pass. Assert visible outcomes, nonempty collections and deterministic locale, time and viewport inputs.

- jsdom lacks real layout. Confirm Embla emits `select` and Recharts produces SVG before asserting on either. Use a browser for layout or isolate the calculation.
- Check `pointerType` reaches touch handlers. Set `TZ` before starting the test process. Reproduce remounts explicitly.
- `env="test"` renders `OptionalPortal` inline and skips `Transition`'s `Activity` path. Use `env="default"` for portal placement and effect teardown.

## 5. Accessibility and RTL

Check names on roles that support them, keyboard access, focus return, hidden content, scroll lock and local direction overrides. `pointer-events: none` leaves content tabbable. Test arrow keys, physical offsets, positioning libraries and fixed elements when scrollbars disappear. Compare sibling components.

## 6. Integration and documentation

Follow [write-documentation](../../write-documentation/SKILL.md). Trace changelog claims to exports, props to supported pages, Styles API entries to components and demos to story registrations. Check rendered examples.

For each new package, compare a sibling's registration in:

- `scripts/docgen/docgen-paths.ts`, `scripts/llm/compile-llm-doc.ts` and `.github/ISSUE_TEMPLATE/bug_report.yml`
- `apps/mantine.dev`: dependencies, `next.config.mjs`, `_app.tsx` styles, MDX metadata, navigation and `MdxPackagesInstallation` data
- `packages/@docs/demos` and `packages/@docs/styles-api`: dependencies, data and exports
- Package manifests: matching versions, peer dependencies and Node requirements
