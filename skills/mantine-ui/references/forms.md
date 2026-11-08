# Forms

Rules for every form: which input to use, labels, rows, sections and behavior. The files in
`components/` hold the details for one input each.

## Choosing inputs

### The input made for the data

See [inputs](components/inputs.md) for the mapping. A plain `TextInput` is for free text only.

### `Select` is `searchable` only above about 15 options

Twelve timezones or five statuses are scanned, not searched. See [select](components/select.md).

### Dates are typed first

`MaskedDateInput` for a single date and `MaskedDateInput withTime` for a moment;
`DatePickerInput` only for dates found by browsing a calendar and for ranges (two months from
`sm` up, one on phones: `numberOfColumns={useMatches({ base: 1, sm: 2 })}`); never a date input
next to a `TimeInput`, never day / month / year selects. See
[date-pickers](components/date-pickers.md).

### Small counts have minus and plus buttons

A count people step through rather than type (tickets, guests, seats, rooms, up to about 20) is
`NumberInput controlsPosition="sides"` with `min`, `max` and `allowDecimal={false}`: the
decrement button on the left, the increment button on the right and the value centered. The
stacked chevrons of the default controls are small targets for a value that changes by one.
Values people type (amounts, years, percentages) set `hideControls`. 9.x: `controlsPosition`
does not exist; build the same with `hideControls`, `handlersRef` and an `ActionIcon` in each
section. See [number-input](components/number-input.md).

### A value and its unit are one input

Amount + currency, interval + period (`every 2 weeks`), size + `px`: `NumberInput` with a
`NativeSelect` in the `rightSection`, never a number field beside a radio group or a second
select. See [number-input](components/number-input.md#a-value-and-its-unit-are-one-input).

### Collected values are pills inside the input

Several dates are `DatePickerInput type="multiple" valueDisplay="pills"`; keys and tags picked
elsewhere live in a `PillsInput`-based input (no `leftSection` icon in front of the pills;
Backspace removes the last pill whole). Keep its size and height the same as `MultiSelect` (no
custom minimum height); use `Input.ClearButton`, not `ActionIcon`, to clear it from
`rightSection`. Never bordered rows with trash icons. See
[inputs](components/inputs.md#values-collected-one-at-a-time).

### Custom inputs look like inputs

A value picked in a modal or a popover is displayed in an `Input`-based component, never as a
`Button` with chips under it: `PillsInput` with pills for several values (like `MultiSelect`),
`InputBase readOnly pointer` with the value as text for one value (like `Select`); pills never
show a single value. See [inputs](components/inputs.md#custom-inputs-that-open-a-picker).

### Inputs use the default font

Monospace is for code inputs only (`JsonInput`, scripts); keys, slugs and URLs are regular
inputs. Inline controls under a label (`SegmentedControl`, `Rating`, `Chip.Group`) are wrapped
in a block so they do not share the line with the label, see
[inputs](components/inputs.md#non-input-controls-under-a-label).

### Drop zones are tall

A `Dropzone` is a target people drop files on: `mih={140}` (single file) or more, icon above two
lines of text, never a one-line strip, see [dropzone](components/dropzone.md).

## Labels and markers

### Required is a red asterisk

Required is a red asterisk after the label (`withAsterisk` on inputs, `Input.Label required` or
a `*` span in `c="red"` in lists and summaries), never a badge or the word "required". Optional
fields carry no marker at all.

### Optional fields are not marked

Required fields carry the asterisk; every other field is optional and nothing says so. Never
write `Optional` or `(optional)` in a label, description, legend or placeholder, and never title
a group `Invoice details (optional)`: say what the group is for instead (`Add these to get an
invoice for your company`).

### Every input has a `placeholder`

The label text, or a format example when it helps more (`you@example.com`, `YYYY`). This
includes rich text editors (placeholder extension) and drop zones (the hint text).

### Standalone `Input.Label` is not an HTML label

For a list or section with no single input, set `labelElement="div"`; the default `<label>`
would be unassociated. See [inputs](components/inputs.md#non-input-controls-under-a-label).

### `Input.Wrapper` around anything that is not an input gets `withBlockChildren`

`Input.Wrapper` around anything that is not an input gets `withBlockChildren` (`Dropzone`,
`SegmentedControl`, `RichTextEditor`, a button with pills under it): without it the child sticks
to the description. Decide by the installed types, not a version string: only when the prop is
missing (9.x) wrap the child in a `div` with the margin instead.

### Every control says what it does

A select or input without a visible label (rows of field / operator / value, a conjunction, a
unit) gets its meaning from a caption row over the grid (an `Input.Label labelElement="div"` per
column, once per group) or from the sentence it sits in (`Match [all] of the following
conditions`), never from a placeholder alone. A select that changes the meaning of a whole list
reads as a sentence, not as a toggle floating above the list.

## Rows and spacing

### Inputs sharing a row share their anatomy

Inputs in one row either all have a `description` or none has one, including a description that
appears only for some values (`Each team ticket is for five people` once the team ticket is
chosen). A description pushes its input down and the row stops lining up. Put such a note in the
label (`Number of teams, 5 people each`), as text under the row, or give the input a row of its
own. See [inputs](components/inputs.md).

### A row holds inputs of one height

A `SimpleGrid` row pairs an input with an input; a stacked `Checkbox.Group` or `Radio.Group`
(two to three times the height of a select) gets a row of its own or sits next to another
stacked group, never beside a single input or a date. See [radio](components/radio.md).

### Inputs take the full width

Inputs take the full width of their column. No `maw`, `w` or `style={{ width }}` on an input
because its value is short; a short value sits in a `SimpleGrid` column or a `Group` with its
sibling instead.

### Coupled fields are one block

A field and the inputs it reveals (`Repeat` + `Repeat every`, `Ends` + count or date) sit in a
`Stack gap="xs"` of their own, right under each other, so the form's larger gap separates
groups, not members of a group.

### Input spacing is tighter than section spacing

Put related plain fields in a `Stack gap="md"` (or a grid with the same row gap), and use
`gap="xl"` only between whole sections. Do not make Name and Description as far apart as
Conditions and Actions.

### A field and its action share a line

A field and its action share a line on desktop: the field grows, the button keeps its width and
is rendered through the input's `inputContainer`, so an error under the field never pushes the
button; the row inside `inputContainer` aligns to the end, so an input with a description (which
gets a small top margin) and the button line up. See
[inputs](components/inputs.md#a-field-and-its-action).

### Errors never move neighbors

Rows of inputs align to the top (`align-items: start` on the grid, never `align="flex-end"` on a
`Group`): an error message grows its own cell downward and the inputs beside it stay where they
were. The alignment problem and its fixes are described at
https://help.mantine.dev/q/align-input-button.

### Radios and checkboxes stack

A `Radio.Group` or `Checkbox.Group` with more than two options is a vertical `Stack gap="xs"`; a
row holds two options at most. `SegmentedControl` (one choice) and `Chip.Group multiple`
(several) are the horizontal forms for short words. Independent checkboxes that belong to one
field ("Half day on the first day", "Half day on the last day") stack the same way, never spread
across a `Group` or `SimpleGrid` row. See [radio](components/radio.md).

### Checkboxes, radios and switches in a list have no `description`

A row that needs two lines or a badge is a `Checkbox.Card` / `Radio.Card`, see
[inputs](components/inputs.md#lists-of-checkboxes-radios-and-switches).

### A pill input in a row with other controls stays one line

In a toolbar or filter row, a `MultiSelect`, `TagsInput` or `TreeSelect` gets
`wrapPills={false}` and `maxDisplayedValues={1}`: the pills stay on one line, shrink with an
ellipsis, and further values collapse into a `+N more` pill. Pills wrapping to a second line
make the input taller than its neighbors and break the row. Give the input room for one short
pill and the `+N more` pill (about 240px). 9.x: `wrapPills` and `maxDisplayedValues` do not
exist; show the count as text instead. A pill input alone in a form column may wrap.

### Nested form content follows the form's text rhythm

A picker, option card or repeated row inside a form with `sm` inputs uses `sm` primary text and
`xs` secondary text, with compact spacing; do not let default-sized text and roomy card padding
make it look like a separate view. See [text](components/text.md#text-rhythm-inside-forms) and
[surface](components/surface.md).

### Peer choice cards have a common height across the grid

Peer choice cards have a common height across the grid, not just within each grid row. Give each
card a shared `min-height` that accommodates the expected wrapped text; let longer or translated
content grow rather than clipping it. See [surface](components/surface.md).

### Switches on raised surfaces need a visible off state

Check the track against its immediate background in both schemes, not just the page. For a
custom track, set `--switch-bg` on the track (not `--switch-track-bg`, which Mantine does not
use) and keep a visible edge; confirm the checked color still wins. See
[inputs](components/inputs.md#switch-contrast-on-raised-surfaces).

## Sections and order

### The thing's own fields come first

Name, description and the one or two values that identify the item sit at the top as plain
fields under the page title, never in a fieldset whose legend repeats that title; the lists and
groups that configure it follow in fieldsets; a derived summary, if any, sits below them as
structured text (a line, then bullets), never as one long sentence. See
[text](components/text.md#derived-summaries).

### Section headers go above the fields

Section headers go above the fields, full width, never in a side column. See
[text](components/text.md#section-headers).

### Fieldset is for groups, not pairs

A legend and a border earn their place around a list of rows or a larger group of related fields
(an address). Two or three fields (company and VAT number) are a section of the form: a short
heading above them, or just the fields where the form reaches them. See
[fieldset](components/fieldset.md).

### `Fieldset` always has its border

`variant="unstyled"` is not used; inside a `Surface` use a titled `Surface` instead. See
[fieldset](components/fieldset.md).

### Progress components show progress

`Stepper` and `Timeline` are for sequences and states (a wizard, a history); parts of a form
that are all editable at once are sections, with a `Fieldset` legend when their body is a list
of rows. See [fieldset](components/fieldset.md).

### `Surface` inside forms is a layout choice

A form sits on the page by default; a `Surface withBorder` card around a group of fields is used
when the page shows other content next to the form or the user asks for cards. Blocks inside the
form (a nested group, a totals or summary block) are never raised `Surface`s: plain text, or the
default border with the sunken background when the block needs an edge. See
[surface](components/surface.md).

### Growing fields go last

`Textarea autosize`, rich text, dropzones and code inputs are the last input of their section;
short inputs never sit below them. See [textarea](components/textarea.md#position-in-the-form).

## Lists of rows

### Rows of one shape are a grid, rows of many shapes are blocks

A list whose rows all have the same fields (line items, conditions, invitees) is one grid: a
caption row, then one row per item with unlabeled inputs; the drag handle is the first thing in
the row, the other controls (duplicate, remove) fill the last `auto` column; no per-row title,
the row number lives in the `aria-label`s; an input most rows never show (a custom rate behind
`Custom`) sits under its trigger in the same cell, not in a column of its own. Use `Input.Label
labelElement="div"` for captions, keep the gap to inputs tight, and do not draw dividers between
sortable grid rows. Give draggable rows an opaque background matching their parent so underlying
content cannot show through while they move. Rows whose fields depend on the row's type (actions
with per-type parameters) or that need more than one line of inputs are blocks: a header row
(small title, remove action) above labeled inputs. One pattern per list. See
[inputs](components/inputs.md#rows-of-unlabeled-inputs).

### One kind of remove per level

Rows remove themselves with a trash `ActionIcon`; the container that holds the rows (a group, a
section) is removed with a text button (`Remove group`, `variant="default"`), so two identical
icons that delete different things never sit side by side. See [button](components/button.md).

### A drag handle means "drag from here only"

Render a grip icon only when dragging starts from the handle and the rest of the item does
something else (click opens it, text is selectable). The handle has `grab`/`grabbing` cursors;
an item draggable as a whole has no handle and gets those cursors on the item instead. See
[action-icon](components/action-icon.md).

## Behavior

### The submit button is never disabled

Submit validates and shows errors; `loading` is the only state. Validation runs on submit, not
while the user is still in the field: a value with a unit select (`10 [%]` → `[USD]`), a date, a
number must be changeable without an error appearing mid-edit (see the mantine-form skill).
Secondary actions sit where they act: `Add another` under its list, not in the footer. See
[button](components/button.md).

### Long forms get an error summary

More than one screen or several steps: `Alert color="red" title="There is a problem"` above the
fields listing each error as a link to its field, same wording as inline; the links take the
alert's color (`Anchor c="red"`), never the default blue. See [alert](components/alert.md).

### Defaults only for settings

Preselect what nearly everyone keeps (`Does not repeat`, the browser timezone); questions start
empty and a required question is never preselected.

### No enabled switch on a create form

A new rule, webhook or integration is created enabled; enabling and disabling is an action on
the saved item (a `Switch` in its list row or settings).

### One unsaved-changes bar per page

Several independent forms share one `ActionBar` at the bottom (`opened` while any form is dirty,
Cancel resets them all, Save submits them all); sections have no Save/Cancel rows of their own.
See [action-bar](components/action-bar.md).

### A modal never opens on a dropdown

Do not autofocus a combobox-based input (searchable `Select`, `Autocomplete`, `TagsInput`,
custom `Combobox`): it opens its options over the form. Move it after a text input, or start the
content with `<FocusTrap.InitialFocus />` when it must be first. See
[modal](components/modal.md).

### Loading skeletons match the fields

A static form's skeleton has one label and one input skeleton per field in the real layout, so
nothing shifts when the data arrives; a generic set of skeleton rows is only for forms whose
fields come from the data. See [skeleton](components/skeleton.md).
