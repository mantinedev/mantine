# Radio, Checkbox groups, SegmentedControl and coupled fields

## Layout of the options

- A `Radio.Group` or `Checkbox.Group` with more than two options is a vertical `Stack gap="xs"`; the same for a row of `Switch`es. A row of three or
  more radios reads as a sentence the eye has to parse (`Does not repeat  Daily  Weekly  Monthly
  Yearly`) and wraps unpredictably on narrow screens.
- A stacked group never shares a `SimpleGrid` row with a single input: it is two to three
  inputs tall, and the row's other column hangs at the top next to an empty space. Give it a
  row of its own or pair it with another stacked group.
- Set `withBlockChildren` on a stacked `Checkbox.Group` / `Radio.Group` (10.0): the options are
  block children, and the prop keeps the xs/2 gap between the last option and the error, and
  between the description and the first option. Do not add `mt` to the options `Stack` when the
  group has a label but no description: it doubles the normal input label-to-control gap. In 9.x
  give the options `Stack` an `mb="xs"` when the group can show an error.
- A row is for exactly two options (`Yes / No`, `Personal / Company`). Weekdays, permissions, categories: seven or five checkboxes in a row read as a sentence and wrap; stack them, or use `Chip.Group multiple` when the options are one short word each and a horizontal row is the point (weekday pickers).
- When the options are short words and there are 2 to 5 of them, `SegmentedControl` is the
  compact horizontal alternative (`fullWidth` under a label, inside `Input.Wrapper
  withBlockChildren`).
- When a mode selector has several options and each choice configures different fields (for
  example, `Repeat: Does not repeat / Daily / Weekly / Monthly / Yearly`), a `Select` keeps the
  control compact and leaves room for its dependent fields. Do not turn these options into a
  long radio list beside or above the configuration.
- No preselected option for a question (`Reason for contact`, `Plan`); a preselected option only
  for a setting with a clear default (`Repeat: Does not repeat`), see
  [inputs](inputs.md#rules).
- Options have a `label` only; a row that needs a second line is `Radio.Card`, see
  [inputs](inputs.md#lists-of-checkboxes-radios-and-switches).

```tsx
<Radio.Group label="Repeat" withBlockChildren {...form.getInputProps('repeat')}>
  <Stack gap="xs">
    {REPEAT_OPTIONS.map((option) => (
      <Radio key={option.value} value={option.value} label={option.label} />
    ))}
  </Stack>
</Radio.Group>
```

## Coupled fields

A selector and the inputs it reveals or configures (`Repeat` + `Repeat every`, `Ends` + the
occurrence count or the end date, `Payment method` + card fields) belong together, and the form
has to show it. Spacing alone does not: when the pair sits in the form `Stack` with the same gap
as every other field, nothing tells the user that `Repeat every` is part of `Repeat`.

- Put the controlling field and its dependent fields in one block with a smaller gap than the
  form: `Stack gap="xs"` inside the form's `Stack` (default `md` gap).
- Dependent fields appear directly under their controlling field, never after unrelated fields.
- A group with a name of its own (`Recurrence`, `Shipping address`) gets a `Fieldset` legend or
  a `Surface` title row, see [fieldset](fieldset.md).
- Keep the selector and all of its related configuration in that same group. For recurrence,
  put `Repeat`, interval, weekday/monthly rules and `Ends` in one `Fieldset legend="Recurrence"`;
  show only the fields applicable to the selected repeat mode.
- Revealed fields keep the form's width like every other input; no `maw` or `w` on inputs.

```tsx
<Stack gap="xs">
  <Radio.Group label="Ends" {...form.getInputProps('ends')}>…</Radio.Group>
  {ends === 'after' && <NumberInput label="Occurrences" {...form.getInputProps('count')} />}
  {ends === 'on' && <DatePickerInput label="End date" {...form.getInputProps('until')} />}
</Stack>
```
