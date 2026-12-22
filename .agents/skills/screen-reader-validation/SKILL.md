---
name: screen-reader-validation
description: Use when asked to test Mantine components with screen readers, including VoiceOver announcements and keyboard interaction.
---

# Screen reader validation

Test only what screen reader users can perceive and operate. Skip contrast, layout and other visual checks. Reserve the desktop for the VoiceOver baseline and final confirmation.

For multiple components or an unattended run, use the [audit queue and batch workflow](references/batches.md). Follow the same checks for each component.

## 1. Research and build stories

- Cite [WAI-ARIA](https://www.w3.org/TR/wai-aria/), the [APG pattern](https://www.w3.org/WAI/ARIA/apg/patterns/) and relevant native HTML semantics. Distinguish requirements from recommended and optional interactions.
- Trace props, implementation, tests and examples. Map **every reachable screen reader state and transition in scope** to a story, actions and expected focus, name, role, value, state and announcements. Include entry/exit, cancellation, disabled, read-only, validation, empty and asynchronous states where supported.
- Check `git status --short`. Create a unique `<Component>VoiceOver.story.tsx` beside the component. Record and reuse the path. Preserve existing work. Export one deterministic story per setup with focusable neighbors.
- Start `COMPONENT=SelectVoiceOver npm run storybook:worktree` with the actual file stem. Use the printed port and `/index.json` to find `/iframe.html?id=<id>&viewMode=story` URLs.

## 2. Run headless checks

- Before requesting desktop time, script every route outside the checkout using the repository's Playwright. Run page interactions serially in headless WebKit and Chromium from fresh pages. Reserve `VO+` steps for VoiceOver.
- Use `page.keyboard`, wait for observable changes and assert outcomes after each action. Check DOM focus, values, ARIA relationships and `page.locator('body').ariaSnapshot()` including portals. After options reorder, for example, Enter must commit the active descendant's value.
- In Chromium inspect `Accessibility.getFullAXTree` via `page.context().newCDPSession(page)`. Supplement assertions with nonvisual axe-core checks on distinct states (resolve axe-core from `jest-axe`). Check live-region exposure and updates. Headless evidence cannot confirm speech or VoiceOver cursor behavior.
- Check scanner findings against the pattern and actual keyboard behavior. Correct broken fixtures and scripts before VoiceOver. Record component failures for the baseline.

## 3. Establish the VoiceOver baseline

Run the full [VoiceOver session](#voiceover-session) before changing the component. Report both sets of results. If all checks pass, skip to cleanup.

Report environment, coverage, gaps and each issue's story, exact command, sourced expectation, observed speech/focus and impact. Distinguish component defects from browser or VoiceOver behavior.

## 4. Implement fixes

Preserve the rendered appearance and public API. Defer fixes requiring visual changes, new required props, changed defaults or other significant API changes. Report the tradeoff and continue with independent issues.

Agree on fixes with the user unless they requested autonomous fixes. In that case, fix confirmed in-scope defects independently. Reproduce each defect, add regression tests and run the [edit-cycle checks](../verify/SKILL.md#after-each-edit-cycle). Keep steps 4–6 headless. Do not run VoiceOver or its doctor.

## 5. Run parallel review

If `git config --local --bool --get mantine.parallelReview` prints `true`, run [parallel-review](../parallel-review/SKILL.md) once. Fix confirmed findings and rerun affected checks. Report unresolved issues and incomplete reviews. Reuse the review for follow-up fixes and final verification.

## 6. Recheck headlessly

Replay failing routes first, then the full headless matrix from step 2. Fix regressions and repeat until clean. If blocked, report the gap and defer final VoiceOver testing.

## 7. Confirm with VoiceOver

Only after headless checks pass, repeat the full [VoiceOver session](#voiceover-session), failures first. Report results as in step 3. Return unresolved issues to step 4.

## 8. Cleanup

Close your browsers and servers when done or blocked. Keep stories and scripts for unresolved or deferred checks. Once all checks pass, remove only those you generated, preserve user edits, check the diff and [verify](../verify/SKILL.md) lasting changes.

## VoiceOver session

Confirm desktop availability before each session, including the doctor. For a [preapproved window](references/batches.md#coordinate-one-batch), enforce its cutoff on every command. Otherwise ask first. If unavailable, report headless results and defer VoiceOver. Ask the user to leave Safari in front, avoid typing and silence notifications. Omit unrelated alerts. Tell the user when the desktop is free.

On an interactive Mac, run `npm run vo -- doctor`. First use: enable AppleScript control in VoiceOver Utility → General, grant the terminal or IDE Accessibility in System Settings → Privacy & Security, and accept Automation prompts. Share failures, help with setup and retry. If blocked, stop.

Run routes serially from fresh pages. Confirm the title and initial focus with `npm run vo -- run "$url" wait:3000 VO+F4`. Account for Storybook's direction toggle. See `npm run vo -- --help`. If one Tab reaches Select:

```sh
npm run --silent vo -- run "$url" wait:3000 Tab Enter ArrowDown ArrowDown Enter Enter ArrowDown Escape wait:4000 VO+F4
```

- Test page keys and VoiceOver navigation and activation (`VO+ArrowRight`, `VO+Space`). Compare `speech`, `cursor`, `keyboard`, `role`, `value` and `expanded` after each action with expectations and headless evidence. Check Escape restores focus and preserves the committed value where expected.
- Last-phrase sampling can miss rapid or repeated speech. Retry with waits and `VO+F3`/`VO+F4`. Missing evidence, lost focus, intercepted keys and incomplete runs are inconclusive.
