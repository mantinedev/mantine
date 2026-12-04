# ActionIcon

- Icon-only actions are `ActionIcon variant="default"` with an `aria-label` that names the
  action and its target (`aria-label="Remove position 1"`). Never `subtle` or `light`.
- **Size follows the row.** In a list row the actions take the same `size` as the tile next to
  them (`size="lg"` with a `size="lg"` `ThemeIcon`); beside inputs use the input sizes
  (`size="input-sm"` next to `size="sm"` inputs, `size="input-md"` next to `size="md"`
  inputs). A row has enough height for `lg` controls;
  small `md` icons in a tall row waste the click area.
- Grouped actions (edit + remove) sit in `Group gap={6} wrap="nowrap"`, destructive one last.
- Destructive actions keep the default variant and color only the icon:
  `<IconTrash size={18} color="var(--mantine-color-red-text)" />` (`16` in `md`/`input-sm`).
- **Drag handles** are `ActionIcon variant="default"` of the row size with `IconGripVertical`,
  `aria-label="Reorder <item>"`, `cursor: grab` and `cursor: grabbing` while active or dragging
  through a class, and the dnd-kit
  listeners/attributes spread on the `ActionIcon`. The handle must look exactly like the other
  controls of the row: same size, same variant. It is always the first element of the row, in a
  grid row and in a block header alike; duplicate and remove go last.
- Use the icon components, not text glyphs (`↕`, `×`), for drag and remove controls. Put both
  icons in the same header row and center-align them; do not offset either with arbitrary margins.
- **Do not interrupt a sequence of fields with a row action.** Put remove after the last field
  when every row has all fields. For a condition whose value field may be absent, use
  `Input.ClearButton` in the field `Select`'s `rightSection` instead of an `ActionIcon` between
  field and operator. Set `rightSectionPointerEvents="all"`, give the button an accessible
  remove label, and stop its click from opening the select. This embedded clear-style control
  is the exception to the default-variant rule for standalone icon actions:

  ```tsx
  <Select
    label="Condition 1 field"
    rightSectionPointerEvents="all"
    rightSection={
      <Input.ClearButton
        aria-label="Remove condition 1"
        onMouseDown={(event) => event.preventDefault()}
        onClick={(event) => { event.stopPropagation(); removeCondition(); }}
      />
    }
  />
  ```

- When the action sits beside an input that has a label, align it with the input, not the label:
  render a standalone icon inside that input's `inputContainer`, or move it to the row header.
  See [a field and its action](inputs.md#a-field-and-its-action). A standalone blank label or
  a fixed `mt` can drift when a label wraps, a description appears or an error is shown.

```tsx
<Group gap={6} wrap="nowrap">
  <ActionIcon variant="default" size="lg" aria-label={`Edit field ${field.label}`} onClick={onEdit}>
    <IconPencil size={18} />
  </ActionIcon>
  <ActionIcon variant="default" size="lg" aria-label={`Remove field ${field.label}`} onClick={onRemove}>
    <IconTrash size={18} color="var(--mantine-color-red-text)" />
  </ActionIcon>
</Group>
```
