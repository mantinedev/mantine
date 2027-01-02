---
name: mantine-combobox
description: >
  Build custom dropdown/select/autocomplete/multiselect components using Mantine's Combobox
  primitives. Use this skill when: (1) creating a new custom select-like component with
  Combobox primitives, (2) building a searchable dropdown, (3) implementing a multi-select
  or tags input variant, (4) customizing option rendering, (5) adding custom filtering logic,
  or (6) any task involving useCombobox, Combobox.Target, Combobox.Option, or Combobox.Dropdown.
---

# Build a combobox with Mantine 10

## Start with the smallest API

- Standard input: `Select`, `MultiSelect`, `Autocomplete` or `TagsInput`. Customize rows with `renderOption`. For external control pass `store={store}` from `useSelect`, `useMultiSelect`, `useAutocomplete` or `useTagsInput`. Configure value, search and dropdown state on the store, not both.
- Button plus options: `ComboboxPopover` handles opening, search, check marks, keyboard navigation, groups and disabled items. `multiple` takes an array and keeps the dropdown open.
- Hierarchy: `TreeSelect` with unique values, `children` and single, multiple or checkbox mode. For custom expansion, flat search paths or selectable leaves only, render visible rows as `Combobox.Option` and decide whether to expand or select in `onOptionSubmit`.
- Custom layout, actions, headers, footers or virtualization: use `Combobox` and `useCombobox`.

```tsx
import { Button, ComboboxPopover } from '@mantine/core';

interface BranchPickerProps {
  branches: string[];
  current: string;
  onSwitch: (branch: string) => void;
}

export function BranchPicker({ branches, current, onSwitch }: BranchPickerProps) {
  return (
    <ComboboxPopover
      data={branches}
      value={current}
      onChange={(branch) => branch !== null && onSwitch(branch)}
      allowDeselect={false}
      searchable
      nothingFoundMessage="No branches"
    >
      <ComboboxPopover.Target>
        <Button variant="default">Branch: {current}</Button>
      </ComboboxPopover.Target>
    </ComboboxPopover>
  );
}
```

## Wire custom behavior

Start with the matching [pattern](references/patterns.md). Look up exact store methods, selectors and props in the [API](references/api.md).

- **Target:** Use `openOnPress` on `Combobox.Target` for a [text input](references/patterns.md#searchable-select-input-trigger), adding `openOnFocus` to open on Tab. Use `targetType="button" toggleOnPress` for a [button](references/patterns.md#basic-select-button-trigger). For [pills](references/patterns.md#multi-select-with-pills), put press and focus props on `DropdownTarget` and wrap the input in `EventsTarget`.
- **Value:** `active` marks the current value; show a check or a 1px primary outline in a grid. `data-combobox-selected` marks the keyboard highlight. Make all nested labels and icons inherit its color. Preserve original option labels and casing while filtering.
- **Submission:** `onOptionSubmit` decides what happens. Close on completion. For another token, folder or filter value, keep the next list open for both mouse and keyboard. Backspace in an empty field removes one whole token.
- **Results:** Cap `Combobox.ScrollArea` with `mah` or [fit the viewport](references/patterns.md#dropdown-that-fits-the-viewport). Update the selected index when results change, reset on close. For [remote search](references/patterns.md#async-search), debounce, reject stale results and distinguish loading, empty, failure and retry. Keep the search mounted and focusable while options load.

## Test keyboard intent

1. Arrows open and skip disabled options. Enter submits the highlight; Escape closes only the dropdown inside a modal. Button targets also handle Space, Home, End and typeahead (except virtualized typeahead). Avoid duplicating built-in handlers. For [textarea suggestions](references/patterns.md#suggestions-for-a-textarea), disable target keyboard navigation and handle the relevant keys explicitly.
2. After results render, highlight the first valid option only when typed text cannot be committed as-is. Enter must choose or show validation. For [complete free text](references/patterns.md#free-text-input-with-suggestions) reset the highlight: Enter commits and Tab leaves. After explicit drill-down, highlight the first child once so repeated ArrowRight works.
3. For [search inside the dropdown](references/patterns.md#search-inside-the-dropdown), focus search on open. With only search and options, close on blur and let Tab leave. With extra controls, use `FocusTrap` around the dropdown contents. Tab cycles controls; Escape from any control closes and restores target focus.
4. Prevent button mouse-down from blurring search before Retry or Clear. For label-based controls like `SegmentedControl`, refocus search after pointer changes only. Arrow keys must leave focus on the radio. Check [clear without reopening](references/patterns.md#clear-button).

## Large lists and icon grids

Use [useVirtualizedCombobox](references/patterns.md#virtualized-list) for hundreds of rows. Keep the scroll viewport mounted through empty results, pass `viewportRef` to the virtualizer and scroll only far enough to reveal a clipped row. Set grid width explicitly and cap `Combobox.Dropdown` with `maxWidth`.

Lazy-load large datasets on first open. Show a name until the selected icon loads. Fit roughly eight 40px cells per row in 376px, with 4px gaps and icons up to 20px. Keep recents in the same keyboard order as results and preserve their original style. Inset the search input itself, center empty results and keep controls visible.

For missing details use Mantine MCP `search_docs` and `get_item_doc`, the [docs index](https://mantine.dev/llms.txt) or [Combobox examples](https://mantine.dev/combobox/).
