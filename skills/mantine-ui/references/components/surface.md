# Paper

`Paper` uses the page background regardless of nesting.

- A card on the page: `<Paper withBorder p="lg">`. For a raised panel, set
  `bg="var(--mantine-color-surface-panel)"` explicitly.
- **Repeated rows that contain inputs** come in two layouts, picked by the rows' shape. Rows with
  the same fields (invoice lines, conditions, invitees) are a grid with one caption row and
  unlabeled inputs, see [inputs](inputs.md#rows-of-unlabeled-inputs). Rows whose fields differ
  by type (actions, positions with their own field sets) or need more than one line are blocks:
  a header row (small medium-weight title `<Text size="sm" className={classes.title}>Position 1
  </Text>` on the left, the remove `ActionIcon` on the right) above labeled inputs, rows
  separated by `Divider` or the form gap. A block is plain by default; `Paper withBorder
  p="md"` cards only when the page shows other content next to the form. One style for all rows
  of a list.
- Single-line read-only rows (a field of a model, a member, a file) are `Paper withBorder p="sm"` with
  one `Group gap="sm" wrap="nowrap"`: drag handle, category `ThemeIcon`, two-line texts
  (`flex: 1; min-width: 0` through a class), then the actions in `Group gap={6}`. Everything in
  the row is the same `size` (`lg`). `radius="md"` is the default, leave it out.
- **Type pickers are two-line choice cards**, not compact Button labels. Use a two-column
  `SimpleGrid` on desktop (one column on phones). Each card is one accessible `UnstyledButton`
  with a default border, a category-colored icon in `ThemeIcon variant="default"` on the left,
  and a flex column on the right: title above a smaller description that may wrap. In a form with
  `sm` inputs, use `sm` medium-weight titles, `xs` descriptions, `sm` padding and gap, and an
  `lg` icon tile; avoid `md`/`lg` card padding or default-sized titles. Keep the
  category's icon and color in one definition shared with its read-only list row. Do not put
  two `Text` elements inside a regular `Button`: its label lays them out inline, losing the
  title/description hierarchy. Give every card the same `min-height`, sized for the expected
  longest description, so rows of the grid do not have different heights; allow unexpected text
  to grow. When title plus description is taller than the icon tile, align the tile with the top
  of the text block rather than centering it. See [theme-icon](theme-icon.md).
- Read-only summaries (review steps, receipts) are `Paper withBorder` sections with a title row
  (`Title order={4}` + an `Edit` anchor) and label/value pairs in small text.
- **A form sits on the page background by default.** A `Paper` card around it is a layout
  choice for a page that shows other content next to the form, or when the user asks for cards.
  Default inputs use their own background (`--mantine-color-surface-input`) and border.
- **Nested blocks inside a form** (a sub-group of rows, an indented set of fields) use the
  page background by default. Prefer spacing or a divider when a filled input would blend into a tinted block.

```tsx
// A row whose fields differ by type, as a plain block: a header row and labeled inputs
<div>
  <Group justify="space-between" mb="sm">
    <Text size="sm" className={classes.title}>Position {index + 1}</Text>
    <ActionIcon variant="default" size="lg" aria-label={`Remove position ${index + 1}`}>
      <IconTrash size={18} color="var(--mantine-color-red-text)" />
    </ActionIcon>
  </Group>
  <SimpleGrid cols={{ base: 1, sm: 2 }}>…inputs…</SimpleGrid>
</div>
{index < positions.length - 1 && <Divider />}
```

## Danger zones and destructive areas

A section with destructive actions (delete organization, transfer ownership, revoke keys) looks
like every other section: default border, default background, the same title and description.
Red lives only on the destructive action itself, the button label (`variant="default" c="red"`)
or the trash icon color, and on the filled confirm button inside the confirmation modal. Never a
red border, a red background tint or a red title on the container: in the dark scheme a red
`Paper` border reads as an error state for the whole block and clashes with every other border
on the page.
