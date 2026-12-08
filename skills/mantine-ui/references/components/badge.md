# Badge

A badge is a short status word that belongs to an item: `Published`, `Draft`, `Beta`, `3 new`.
It is not a way to mark a field as required, important or selected.

- Variants: `variant="default"` for neutral statuses, `variant="dot"` with a theme color when
  repeated statuses need a mild color cue, and `variant="filled"` when one status must stand out.
  Never `light` or `outline` for plain labels.
- Items that carry their own color (labels, tags, projects) are not filled badges in that
  color: ten colored badges in a list read loud and the colors stop meaning anything. Use
  `variant="dot"` when the color identifies the item, or `variant="default"` when it does not.
- Size `sm` in list rows and tables, `md` in headers next to a title.
- Keep the Badge component's default font weight, including in dense tables. The regular-weight
  guidance for raw cell values does not apply to text inside a Badge.
- Text is one or two words, written in sentence case (`Shipped`); `Required` is not a badge, see
  [text](text.md#required-marker).
- Labels display uppercase, the Badge default. Do not change it with `tt`, `textTransform` or
  `text-transform` in a class or the theme.
- Words on a pill anywhere on the page (`Sold out`, `38 left`, `Opening keynote` on a card) are
  `Badge`s, never a `span` styled as a pill: a hand-made pill misses the theme's case, size and
  dark colors, and the page ends up with two badge styles.
- A badge is never interactive: a removable chip is `Pill` or `Chip`, a filter is `Chip.Group`.

```tsx
<Badge variant="default" size="sm">Draft</Badge>
<Badge variant="dot" color="green" size="sm">Shipped</Badge>
```
