# Changelogs and migrations

## Changelog

Edit only the unreleased `apps/mantine.dev/src/pages/changelog/` page. Keep sponsors first, then major features.

- Announce visible features and behavior changes. Skip fixes, internals, minor styling and routine customization props.
- Use one `##` per feature. Explain shared behavior once and link each component's docs.
- New package: `##` introduction and one `##` per component. Exception: one DataGrid section in `10-0-0.mdx`, without separate feature or breaking-change sections.
- Prefer two sentences explaining the benefit and one link before code or a reused demo.
- Group related small announcements. End with **Other changes** for minor changes without examples and guide or template deprecations and removals. Keep bullets under 200 characters. Explain how to restore previous behavior when relevant.

> `useForm` is now uncontrolled by default. Typing rerenders only the input, and `form.key()` is no longer needed. See [uncontrolled mode](https://mantine.dev/form/uncontrolled/).

## Migration guides

Update `apps/mantine.dev/src/pages/guides/*x-to-*x.mdx` only when existing user code breaks or behaves differently.

- Name the API or behavior in the heading. Lead with the action: “If you set `x`, remove it.”
- Leave new features in the changelog. Omit internal props, context changes and file moves.
- In audience-grouped guides use `###` under `## Appearance and behavior changes` (developers and agents) and `## Changes for automated migration` (show before and after code for each).
