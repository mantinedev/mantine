---
name: screen-reader-validation
description: Use when asked to validate Mantine component accessibility, screen reader announcements or keyboard behavior with VoiceOver.
---

# Screen reader validation

## 1. Research

- Identify the requested behavior. Read the applicable [WAI-ARIA requirements](https://www.w3.org/TR/wai-aria/) and [APG pattern](https://www.w3.org/WAI/ARIA/apg/patterns/). Cite the relevant sections. Distinguish requirements from suggested and optional interactions. Check native HTML semantics where applicable.
- Trace props, implementation, hooks, tests and examples. Map **every reachable accessibility state and transition in scope** to a story, actions and expected focus, name, role, value, state and announcements. Include entry/exit, cancellation, disabled, read-only, validation, empty and asynchronous states where supported.
- Ask the user to leave Safari in front, avoid typing and silence notifications during runs. VoiceOver may read unrelated alerts; omit them from reports. Run `npm run vo -- doctor` on an interactive Mac. First use: enable AppleScript control in VoiceOver Utility → General, grant the terminal or IDE Accessibility in System Settings → Privacy & Security, and accept Automation prompts. On failure, share the diagnostic, help with setup and retry before creating stories. If unavailable, report blocked.

## 2. Build stories

- Check `git status --short`. Create a uniquely named `<Component>VoiceOver.story.tsx` beside the component following local conventions. Record the new path; reuse it on revalidation. Never overwrite existing work. Export one deterministic scenario per distinct setup. Exercise transitions with real input; add focusable neighbors to test boundaries. Check every matrix row has a route.
- Start `COMPONENT=SelectVoiceOver npm run storybook:worktree` with the actual file stem. Use the printed port and `/index.json` to find each story ID. Open `/iframe.html?id=<id>&viewMode=story` directly. Confirm rendering and tab order, including Storybook's direction toggle. Check initial focus with `npm run vo -- run "$url" wait:3000 VO+F4`.

## 3. Test and resolve

Run every route serially from a fresh page. Use `npm run vo -- --help` for steps. For example, after confirming one Tab reaches Select:

```sh
npm run --silent vo -- run "$url" wait:3000 Tab Enter ArrowDown ArrowDown Enter Enter ArrowDown Escape wait:4000 VO+F4
```

- Test both page keys (sent directly to Safari) and VoiceOver navigation and activation (`VO+ArrowRight`, `VO+Space`). Confirm the page title. Compare `speech`, `cursor`, `keyboard`, `role`, `value` and `expanded` after each action. Check that Escape restores focus and preserves the committed value where expected. Corroborate ambiguous results with DOM focus and ARIA relationships.
- Last-phrase sampling can miss rapid or repeated speech. Retry with waits and `VO+F3`/`VO+F4`; never infer silence or a pass from missing evidence. Treat lost focus, intercepted keys and incomplete runs as inconclusive.
- Summarize coverage, environment, gaps and reproducible issues. Give story, exact command, expected behavior with source, observed speech/focus and impact. Distinguish component defects from browser or VoiceOver behavior.
- Stop servers you started when done or blocked. Keep stories for unresolved or blocked checks. Agree on fixes with the user, implement agreed changes and rerun failing routes and the full matrix. Repeat until clean. Once every check passes, remove only stories you generated, preserve user edits, check the diff and [verify](../verify/SKILL.md) any lasting changes.
