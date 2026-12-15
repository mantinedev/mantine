# Browser and code checks

## Browser baseline and replay

Use an isolated tab with `http://127.0.0.1:<port>/iframe.html?id=<id>&viewMode=story`. Keep the source stable while measuring. Start at 1200 × 1000 and DPR 1. Record the viewport, story arguments, exact inputs and key sequence alongside each measurement.

- **Render every story.** Check for content, error overlays, layout defects and console output. Reload stale bundles and periodically reload during long demo runs to rule out Storybook or Shiki failures.
- **Exercise each demo.** Compare it to the docs and displayed sample. Operate every control. Check actual values, order, counts, exported data and geometry. Try partial input, boundaries and nearby cases.
- **Measure behavior.** Record dimensions, offsets, stacking and focus before and after each interaction. Hit-test handles and buttons with `document.elementFromPoint`. Check keyboard entry and exit, focus return and clicks outside the component.
- **Record evidence.** For failures, include story ID, steps, expected and actual results, console text and a screenshot. Recheck all stories of touched components against their numbers after each fix.

## Code review

- **Correctness:** Check documented combinations, controlled and uncontrolled values, realistic data, empty states, async updates and public types. Check escaping, URLs and handling of untrusted data.
- **Accessibility:** Compare semantics, accessible names, relationships, focus and keyboard behavior with the relevant [APG pattern](https://www.w3.org/WAI/ARIA/apg/patterns/). Check that docs explain any required consumer props.
- **Tests and docs:** Check public JSDoc, defaults, samples and component-specific behavior. Account for shared `@mantine-tests/core` helpers. Use a browser for layout and styling; CSS module fallbacks can supply intentional defaults.
- **Structure:** Flag misleading abstractions, conflicting state ownership and duplicated logic that causes real defects. File size and style preferences alone are low priority.

For lifecycle changes, exercise applicable cases: repeated effect setup and cleanup, `Activity` hide/show, remount with a retained controller, wrapped children, child layout effects before parent effects, same-tick calls, controlled parents rejecting updates, late timers and clock jumps. Use `env: 'default'` for transition timing. Test server output with `renderToString` followed by `hydrateRoot` and check the hydrated DOM.

**High:** Broken documented behavior, crashes, lost data or blocked access. **Medium:** Reachable incorrect behavior, misleading documentation, a broken demo or significant slowdown. Defer cosmetic or contrived cases. Treat regressions caused by this review as a priority.
