---
name: write-documentation
description: Use before writing, editing or reviewing Mantine MDX pages, guides, changelogs or demos in apps/mantine.dev, apps/help.mantine.dev or packages/@docs/demos.
---

# Write Mantine documentation

Follow the [Slider](../../../apps/mantine.dev/src/pages/core/slider.mdx) and [Popover](../../../apps/mantine.dev/src/pages/core/popover.mdx) pages. For compound components, see [Tour](../../../apps/mantine.dev/src/pages/core/tour.mdx).

For release notes or migration guides, read [Changelogs and migrations](references/changelog.md) first.

## Write for readers who skim

- **Explain each demo before showing it.** Use one to three short sentences. End with a colon if the demo follows immediately. Text after a demo should introduce the next example.
- Keep one idea per sentence, ideally under 20 words. Replace long lists of identifiers with a short list or example. Avoid five or more inline code spans in a sentence.
- Explain what readers need to do, including required setup and common pitfalls. Skip implementation details and facts already visible in a demo, props table or keyboard reference.
- Describe what a feature does. Leave sample values and interactions to the demo. Use at most one link next to an example and keep inline code out of link labels.
- Use `##` headings. Search `apps/` for links to an existing anchor before renaming or removing it.

## Choose the right example

- **Types:** Show options and callback payloads as TypeScript interfaces. Match public signatures and document defaults beside the fields.
- **Controllers and stores:** Open with one sentence naming the hook and linking to `/guides/controllers`. Show common actions in the demo. Standalone examples need imports, a data source and store initialization inside the component.
- **Accessibility:** Show required props in code. Use `<KeyboardEventsTable />` for shortcuts and inline code for keys like `Tab`, never `<kbd>`.
- **Inputs:** Put uncontrolled forms after the ref section and loading after the error state. Put clearing and creatable examples after “Read only” or near the end.
- **DataGrid:** Link to the server-side and accessibility guides instead of repeating their examples and tables.

## Format MDX

- Markdown pipe tables do not render. Use a list or `<DataTable />` for comparisons. It is available without an import on `mantine.dev`.
- Backticks in table strings render literally. Use `<code>` elements and wrap literal braces in a string:

```mdx
<DataTable head={['Prop', 'Example']} data={[[<code>size</code>, <code>{'size={10}'}</code>]]} />
```

- Separate consecutive demos with `<br />` on its own line, with blank lines on both sides.
- Match the surrounding formatting by hand. `oxfmt` skips MDX.

## Add or change demos

Work in `packages/@docs/demos/src/demos/`. Check all uses of a shared demo before changing it. Search `apps/mantine.dev/src/pages` for `Demos.<name>` and preserve exports used by released changelogs.

- Teach one behavior per demo. Combine examples that only move controls. If a control depends on another prop, use a separate demo with that prop fixed.
- Keep one-line data and generators in `Demo.tsx`. Put longer datasets in a `data.ts` tab, as in `json-viewer/JsonViewer.demo.rootName.tsx`.
- Keep source expanded on detail pages. Collapse it only on the DataGrid overview wrapper with `defaultExpanded: false`.
- Give searchable DataGrid demos a minimum height and a no-results message. Reuse `getFilterEmptyStateProps` for the default empty state.
- Export new demos from the folder's `index.ts` and register each with `renderDemo` in `<Component>.demos.story.tsx`.

## Check your changes

From the repository root, check changed pages and demos. Pass file paths to check specific files.

```bash
python3 .agents/skills/write-documentation/scripts/check_docs.py
```

Fix findings in edited sections and report any in untouched sections. Follow [verify](../verify/SKILL.md) for browser checks. Inspect the rendered page when checking MDX layout or tables.

When a correction establishes a new writing rule, add it here and update the [checker](scripts/check_docs.py) if it can detect the mistake.
