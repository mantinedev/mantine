# Changelogs and migrations

## Changelog

Edit only the unreleased page in `apps/mantine.dev/src/pages/changelog/`. Keep the sponsor section first, then lead with the most significant features.

- Announce new features and behavior changes readers will notice. Skip bug fixes, internal changes, minor visual tweaks and routine customization props.
- Give each feature one `##` section. If several components share it, describe it once and link each component to its docs section.
- For a new package, use a `##` introduction and one `##` section per component. Keep `10-0-0.mdx` to a single DataGrid section, without separate features or breaking changes.
- Prefer two sentences and one link before a code example or a demo reused from the docs. Show the benefit instead of listing every option or default.
- Group related small announcements in one list. Put changes without an example in **Other changes** at the end, unless the feature needs its own section.
- Keep each **Other changes** bullet under 200 characters. Include how to restore previous behavior when relevant. Put guide and template deprecations or removals here too.

Example:

> `useForm` is now uncontrolled by default. Typing rerenders only the input, and `form.key()` is no longer needed. See [uncontrolled mode](https://mantine.dev/form/uncontrolled/).

## Migration guides

Add an entry to `apps/mantine.dev/src/pages/guides/*x-to-*x.mdx` only when existing user code breaks or behaves differently.

- Name the affected API or behavior in the heading. Start with the action readers need to take, for example “If you set `x`, remove it.”
- Keep new capabilities in the changelog. Omit internal props, context changes and file moves.
- In guides grouped by audience, use `###` entries under `## Appearance and behavior changes` and `## Changes for automated migration`. Both developers and agents should review appearance and behavior changes.
- Show before and after code for each automated migration.
