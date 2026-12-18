---
name: write-documentation
description: Use before writing, editing or reviewing Mantine MDX pages, guides, changelogs or demos in apps/mantine.dev, apps/help.mantine.dev or packages/@docs/demos.
---

# Write Mantine documentation

Model pages on [Slider](../../../apps/mantine.dev/src/pages/core/slider.mdx), [Popover](../../../apps/mantine.dev/src/pages/core/popover.mdx) or [Tour](../../../apps/mantine.dev/src/pages/core/tour.mdx) for compound components. For release notes or migrations, read [changelog rules](references/changelog.md) first.

## Write for readers who skim

- **Explain demos first.** Use one to three short sentences about the feature, setup or common pitfalls. End with a colon only immediately before a demo. Subsequent text introduces the next example.
- Aim for one idea and under 20 words per sentence. Replace five or more inline code spans with a list or example.
- Skip implementation details and facts visible in demos or tables. Use at most one link beside an example. Keep code out of link labels.
- Use `##` headings. Search `apps/` for incoming links before changing anchors.

## Choose the right example

- **Types:** Match public options and callback payloads with TypeScript interfaces. Document defaults beside fields.
- **Controllers and stores:** Open with one sentence naming the hook and linking to `/guides/controllers`. Demonstrate common actions. Standalone examples need imports, data and store initialization inside the component.
- **Accessibility:** Show required props in code. Use `<KeyboardEventsTable />` and inline keys like `Tab`, never `<kbd>`.
- **Inputs:** Uncontrolled forms follow refs, loading follows errors, clearing and creatable examples follow “Read only” or go near the end.
- **DataGrid:** Link to dedicated server-side and accessibility guides.

## Format MDX

Pipe tables do not render. Use lists or `<DataTable />` (no import on `mantine.dev`). Backticks in strings render literally. Use `<code>` and quote literal braces:

```mdx
<DataTable head={['Prop', 'Example']} data={[[<code>size</code>, <code>{'size={10}'}</code>]]} />
```

Separate consecutive demos with `<br />` between blank lines. Match surrounding formatting manually; `oxfmt` skips MDX.

## Add or change demos

In `packages/@docs/demos/src/demos/`, check shared uses first. Search `apps/mantine.dev/src/pages` for `Demos.<name>`. Preserve exports referenced by released changelogs.

- Teach one behavior. Combine examples differing only in control placement. Isolate dependent controls with the prerequisite prop fixed.
- Keep one-line data and generators in `Demo.tsx`; move longer datasets to `data.ts` as in `json-viewer/JsonViewer.demo.rootName.tsx`.
- Expand source on detail pages. Reserve `defaultExpanded: false` for the DataGrid overview wrapper.
- Searchable DataGrid demos need minimum height and a no-results message. Reuse `getFilterEmptyStateProps`.
- Export via `index.ts` and register with `renderDemo` in `<Component>.demos.story.tsx`.

## Check your changes

```bash
python3 .agents/skills/write-documentation/scripts/check_docs.py
```

From the root, check changes or pass paths. Fix edited sections and report untouched findings. [Verify](../verify/SKILL.md) rendered layout and tables.

Add new writing rules here and to the [checker](scripts/check_docs.py) when detectable.
