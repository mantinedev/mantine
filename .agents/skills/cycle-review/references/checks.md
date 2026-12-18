# Browser and code checks

## Browser baseline and replay

Open `http://127.0.0.1:<port>/iframe.html?id=<id>&viewMode=story` in an isolated tab at 1200×1000, DPR 1. Freeze source. Log viewport, story arguments, inputs and key sequence.

- **Stories:** Check content, error overlays, layout and console. Reload stale bundles and periodically refresh long runs to exclude Storybook or Shiki failures.
- **Demos:** Compare docs and sample to every control's output. Check values, order, counts and exports with partial, boundary and nearby inputs.
- **Interactions:** Compare dimensions, offsets, stacking and focus before and after. Hit-test controls with `document.elementFromPoint`. Check keyboard entry and exit, focus return and outside clicks.
- **Failures:** Record ID, steps, expected vs actual, console and screenshot. Replay all stories of touched components against baseline measurements.

## Code review

Review your scope read-only. Return `file:line`, severity, supported input, expected vs actual behavior and reproduction. Flag uncertain claims separately.

- **Correctness:** Trace documented combinations, controlled/uncontrolled values, realistic and empty data, async updates, public types, escaping, URLs and untrusted input.
- **Lifecycle:** Repeat effect setup/cleanup, `Activity` hide/show, remount with retained controller, wrapped children, child-before-parent layout effects, same-tick calls, rejected updates, late timers and clock jumps. Check transitions with `env: 'default'` and hydration with `renderToString`, `hydrateRoot` and DOM assertions.
- **Accessibility:** Compare semantics, names, relationships, focus and keyboard behavior with [APG](https://www.w3.org/WAI/ARIA/apg/patterns/). Check required props are documented.
- **Tests and docs:** Compare JSDoc, defaults, samples and component tests including `@mantine-tests/core` helpers. Check layout in a browser; CSS fallbacks may be intentional.
- **Structure:** Show how abstractions, state ownership or duplication cause a defect.

**High:** Broken documented behavior, crashes, lost data or blocked access. **Medium:** Reachable incorrect behavior, misleading docs, broken demos or significant slowdown. Prioritize review-induced regressions. Defer cosmetic or contrived cases.
