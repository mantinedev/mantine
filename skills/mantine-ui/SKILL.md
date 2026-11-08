---
name: mantine-ui
description: >
  Visual and component decisions for interfaces built with Mantine. Use this skill whenever you
  write or change UI with Mantine components, together with the task-specific skill (mantine-form,
  mantine-combobox): (1) choosing the component for a piece of data (phone, date, period, amount,
  code), (2) button and action variants, icon-only actions, (3) text hierarchy, hints and
  placeholders, (4) cards, surfaces, fieldsets, backgrounds and nesting, (5) lists of repeated
  rows with add/remove actions, (6) icons, sizes and spacing, (7) modals and drawers, or
  (8) reviewing generated UI for consistency with the Mantine look.
---

# Mantine UI Skill

Written for Mantine 10.x. Rules here apply to every component you render; the component files in
`references/components/` hold the details for one component each. Read the file for every
component you are about to use, then write the UI.

## Rules that apply everywhere

- **Floating elements anchored to a fixed element use the fixed strategy.** A `Popover`, `Menu`,
  `Tooltip` or `Combobox` whose target sits inside a `position: fixed` container (a sticky header,
  a floating action bar) gets `floatingStrategy="fixed"` (or `withinPortal={false}` so it renders
  inside the fixed container). With the default absolute strategy the dropdown is positioned
  against the document and drifts away from its target as the page scrolls.
- **One primary action per view**: the default `filled` button. Every other action is
  `variant="default"`. The `light` and `subtle` variants are never used, on any component:
  not on buttons, badges, action icons or theme icons, and not through their CSS variables
  either (`--mantine-primary-color-light`, `--mantine-color-<name>-light`, `-light-color`,
  `-light-hover`) in a CSS module: a selected or current item is marked with a check icon, a
  border or the filled color, never a light tint.
- **Navigation links are `rail` or `filled`.** `NavLink` defaults to the `light` variant, so
  every `NavLink` in app navigation gets `variant="rail"` (or `filled`), or the theme sets it
  once with `NavLink.extend({ defaultProps: { variant: 'rail' } })` when it does not set one.
- **Sidebar links have room.** The page links of an app sidebar are `NavLink size="md"` with
  20px icons: about 40px high, with a wider gap between icon and label. A handful of links
  packed into 32px rows at the top of a tall sidebar looks cramped. Check the rendered height:
  a theme class can fix the `NavLink` height and gaps, and `size` then changes nothing.
- **A search trigger is an input.** A header button that opens search (`Spotlight`) is
  `Input component="button" pointer` with the search icon in `leftSection`, the placeholder
  text as children and the shortcut (`Kbd`) in `rightSection`. Like every input it keeps its
  border color on hover; do not restyle a button to look like a field.
- **Tooltips in a row share a group.** Icon buttons with tooltips next to each other (header
  actions, a toolbar) are wrapped in one `Tooltip.Group`: moving from one button to the next
  opens the next tooltip at once instead of replaying the open delay and animation.
- **Icon-only actions** are `ActionIcon variant="default"`. In a row they take the row's size
  (the same `size` as the tile or input next to them), grouped with `gap={6}`. A destructive
  icon action keeps the default variant and colors only the icon:
  `color="var(--mantine-color-red-text)"`.
- **Everything in one row shares one size.** A `ThemeIcon`, a drag handle and the action icons
  of a list row are all `size="lg"` (or all `size="md"`); a control next to an input is
  `size="input-sm"`. Mixed sizes with the same visual style read as a mistake. Inputs and buttons
  in one toolbar or filter row share one size the same way: a search next to selects and date
  inputs, a button next to inputs. When one control in the row has a size set for it (the
  `DataGrid` toolbar search takes the grid's control size), give the others the same size.
- **A pill input in a row with other controls stays one line.** In a toolbar or filter row, a
  `MultiSelect`, `TagsInput` or `TreeSelect` gets `wrapPills={false}` and `maxDisplayedValues={1}`:
  the pills stay on one line, shrink with an ellipsis, and further values collapse into a `+N
  more` pill. Pills wrapping to a second line make the input taller than its neighbors and break
  the row. Give the input room for one short pill and the `+N more` pill (about 240px). 9.x:
  `wrapPills` and `maxDisplayedValues` do not exist; show the count as text instead. A pill input
  alone in a form column may wrap.
- **Stat cards use `Stat`.** A metric with a label, a value, a unit and a change is `Stat`
  (`label`, `value`, `prefix`/`suffix`, `diff`, `icon`): it formats the number, sizes the unit and
  aligns the change with its arrow. A comparison period goes into the change,
  `<Stat.Diff value={8.1}>+8.1% vs last week</Stat.Diff>` in the compound form. Never hand-build
  the arrow and percentage as an `inline-flex` span inside a line of text: an inline-flex box that
  starts with an icon takes its baseline from the icon and sits off the line.
- **Switches on raised surfaces need a visible off state.** Check the track against its immediate
  background in both schemes, not just the page. For a custom track, set `--switch-bg` on the track
  (not `--switch-track-bg`, which Mantine does not use) and keep a visible edge; confirm the checked
  color still wins. See [inputs](references/components/inputs.md#switch-contrast-on-raised-surfaces).
- **Required is a red asterisk** after the label (`withAsterisk` on inputs, `Input.Label required`
  or a `*` span in `c="red"` in lists and summaries), never a badge or the word "required".
- **Secondary text** (hints, counters, captions, summary labels) is smaller (`size="sm"` or
  `size="xs"`), never `c="dimmed"`. Important values (headline numbers, titles) use
  `c="var(--mantine-color-bright)"`.
- **Disabled controls use the theme's opacity.** Prefer `opacity: var(--mantine-disabled-opacity)`
  (from `theme.disabledOpacity`) instead of a hard-coded gray or opacity. Keep the appropriate
  foreground for the immediate surface before applying opacity: disabled text inside a filled
  selected row needs its contrast color, not the default page text color.
- **Dynamic text keeps its footprint.** Hover/focus details that replace helper text do not switch
  from larger wrapping copy to smaller copy when their line counts are uncertain: the next section
  will jump. Keep the typography consistent and reserve enough lines for both states, or keep the
  instruction visible and put details in a separate reserved area. Check the narrow layout.
  See [text](references/components/text.md#dynamic-helper-text).
- **Short values never break across lines.** A date (`Dec 1`), a time, a duration (`1m 51s`),
  a count with its unit (`2,000 min`) stays on one line: join its parts with a non-breaking
  space (` `) or wrap it in an element with `white-space: nowrap`. Check every line of
  secondary text at the narrowest width it is shown at (a sidebar, a phone).
- **Trailing values in repeated rows align at the end.** Prices, amounts, counts and similar
  right-side values share a right/end edge across the list, regardless of their digit count;
  use `text-align: end` and tabular numerals rather than leaving each value start-aligned in
  an auto-width column. See [text](references/components/text.md#trailing-values-in-rows).
- **Summary values do not inherit label emphasis.** In a label/value card, keep ordinary dates,
  counts and amounts at regular weight and the same readable size as their labels; reserve larger
  or stronger type for a deliberate headline total. See [text](references/components/text.md).
- **Text in a dropdown matches its items.** A user block at the top of a user menu (name and
  email), a header or a footer inside a `Menu` or `Popover` uses the menu items' font size for
  its main line and one step smaller for the secondary line. Themes change the item size (Mantine
  uses `sm`; some presets set `md` in their `Menu` classes), so read it from the theme.
  `Menu.Label` is a small section caption, not a place for the user's name.
- **Nested form content follows the form's text rhythm.** A picker, option card or repeated row
  inside a form with `sm` inputs uses `sm` primary text and `xs` secondary text, with compact
  spacing; do not let default-sized text and roomy card padding make it look like a separate view.
  See [text](references/components/text.md#text-rhythm-inside-forms) and
  [surface](references/components/surface.md).
- **Peer choice cards have a common height across the grid**, not just within each grid row.
  Give each card a shared `min-height` that accommodates the expected wrapped text; let longer
  or translated content grow rather than clipping it. See [surface](references/components/surface.md).
- **Every input has a `placeholder`**: the label text, or a format example when it helps more
  (`you@example.com`, `YYYY`). This includes rich text editors (placeholder extension) and
  drop zones (the hint text).
- **`Input.Wrapper` around anything that is not an input gets `withBlockChildren`**
  (`Dropzone`, `SegmentedControl`, `RichTextEditor`, a button with pills under it): without it the
  child sticks to the description. Decide by the installed types, not a version string: only when
  the prop is missing (9.x) wrap the child in a `div` with the margin instead.
- **Standalone `Input.Label` is not an HTML label.** For a list or section with no single input,
  set `labelElement="div"`; the default `<label>` would be unassociated. See
  [inputs](references/components/inputs.md#non-input-controls-under-a-label).
- **Radios and checkboxes stack.** A `Radio.Group` or `Checkbox.Group` with more than two
  options is a vertical `Stack gap="xs"`; a row holds two options at most. `SegmentedControl`
  (one choice) and `Chip.Group multiple` (several) are the horizontal forms for short words.
  Independent checkboxes that belong to one field ("Half day on the first day", "Half day on the
  last day") stack the same way, never spread across a `Group` or `SimpleGrid` row.
  See [radio](references/components/radio.md).
- **A row holds inputs of one height.** A `SimpleGrid` row pairs an input with an input; a
  stacked `Checkbox.Group` or `Radio.Group` (two to three times the height of a select) gets a
  row of its own or sits next to another stacked group, never beside a single input or a date.
  See [radio](references/components/radio.md).
- **Coupled fields are one block.** A field and the inputs it reveals (`Repeat` + `Repeat
  every`, `Ends` + count or date) sit in a `Stack gap="xs"` of their own, right under each
  other, so the form's larger gap separates groups, not members of a group.
- **Input spacing is tighter than section spacing.** Put related plain fields in a `Stack
  gap="md"` (or a grid with the same row gap), and use `gap="xl"` only between whole sections.
  Do not make Name and Description as far apart as Conditions and Actions.
- **A page header sits close to its content.** The page title and its description are one block,
  the description (`Text size="sm"`) right under the title; the first block of content (stat
  cards, a toolbar, a table) follows at `md`. `xl` separates sections of the page, never the
  header from what it introduces.
- **`Select` is `searchable` only above about 15 options.** Twelve timezones or five statuses
  are scanned, not searched. See [select](references/components/select.md).
- **Collected values are pills inside the input.** Several dates are
  `DatePickerInput type="multiple" valueDisplay="pills"`; keys and tags picked elsewhere live in
  a `PillsInput`-based input (no `leftSection` icon in front of the pills; Backspace removes
  the last pill whole). Keep its size and height the same as `MultiSelect` (no custom minimum
  height); use `Input.ClearButton`, not `ActionIcon`, to clear it from `rightSection`. Never
  bordered rows with trash icons. See [inputs](references/components/inputs.md#values-collected-one-at-a-time).
- **Dates are typed first.** `MaskedDateInput` for a single date and `MaskedDateInput withTime`
  for a moment; `DatePickerInput` only for dates found by browsing a calendar and for ranges
  (two months from `sm` up, one on phones: `numberOfColumns={useMatches({ base: 1, sm: 2 })}`);
  never a date input next to a `TimeInput`, never day / month / year
  selects. See [date-pickers](references/components/date-pickers.md).
- **The submit button is never disabled.** Submit validates and shows errors; `loading` is the
  only state. Validation runs on submit, not while the user is still in the field: a value with
  a unit select (`10 [%]` → `[USD]`), a date, a number must be changeable without an error
  appearing mid-edit (see the mantine-form skill). Secondary actions sit where they act: `Add another` under its list, not in the
  footer. See [button](references/components/button.md).
- **Long forms get an error summary.** More than one screen or several steps: `Alert
  color="red" title="There is a problem"` above the fields listing each error as a link to its
  field, same wording as inline; the links take the alert's color (`Anchor c="red"`), never the
  default blue. See [alert](references/components/alert.md).
- **Defaults only for settings.** Preselect what nearly everyone keeps (`Does not repeat`, the
  browser timezone); questions start empty and a required question is never preselected.
- **A value and its unit are one input.** Amount + currency, interval + period (`every 2
  weeks`), size + `px`: `NumberInput` with a `NativeSelect` in the `rightSection`, never a
  number field beside a radio group or a second select. See
  [number-input](references/components/number-input.md#a-value-and-its-unit-are-one-input).
- **One unsaved-changes bar per page.** Several independent forms share one `ActionBar` at the
  bottom (`opened` while any form is dirty, Cancel resets them all, Save submits them all);
  sections have no Save/Cancel rows of their own. See
  [action-bar](references/components/action-bar.md).
- **Section headers go above the fields**, full width, never in a side column. See
  [text](references/components/text.md#section-headers).
- **`Fieldset` always has its border.** `variant="unstyled"` is not used; inside a `Surface`
  use a titled `Surface` instead. See [fieldset](references/components/fieldset.md).
- **A field and its action share a line** on desktop: the field grows, the button keeps its
  width and is rendered through the input's `inputContainer`, so an error under the field never
  pushes the button; the row inside `inputContainer` aligns to the end, so an input with a
  description (which gets a small top margin) and the button line up. See [inputs](references/components/inputs.md#a-field-and-its-action).
- **Errors never move neighbors.** Rows of inputs align to the top (`align-items: start` on the
  grid, never `align="flex-end"` on a `Group`): an error message grows its own cell downward and
  the inputs beside it stay where they were. The alignment problem and its fixes are described
  at https://help.mantine.dev/q/align-input-button.
- **Buttons never shrink** in a row with text: the text block flexes, the button keeps its width.
- **Growing fields go last.** `Textarea autosize`, rich text, dropzones and code inputs are the
  last input of their section; short inputs never sit below them. See
  [textarea](references/components/textarea.md#position-in-the-form).
- **A modal never opens on a dropdown.** Do not autofocus a combobox-based input (searchable
  `Select`, `Autocomplete`, `TagsInput`, custom `Combobox`): it opens its options over the form.
  Move it after a text input, or start the content with `<FocusTrap.InitialFocus />` when it
  must be first. See [modal](references/components/modal.md).
- **Exiting elements keep their content.** A closing `ActionBar`, `Modal`, `Drawer` or
  notification renders a snapshot of its last open content until the transition ends; state is
  cleared in `onExitTransitionEnd`, never in `onClose`. See
  [transitions](references/components/transitions.md).
- **Red only on the action.** Danger zones and delete rows keep the default border and
  background; red appears on the destructive button label or icon and on the confirm button in
  the modal, never on a container border, background or title. See
  [surface](references/components/surface.md#danger-zones-and-destructive-areas).
- **Inputs take the full width** of their column. No `maw`, `w` or `style={{ width }}` on an
  input because its value is short; a short value sits in a `SimpleGrid` column or a `Group`
  with its sibling instead.
- **Loading skeletons match the fields.** A static form's skeleton has one label and one input
  skeleton per field in the real layout, so nothing shifts when the data arrives; a generic set
  of skeleton rows is only for forms whose fields come from the data. See
  [skeleton](references/components/skeleton.md).
- **Persisted state must hydrate consistently.** In an SSR-rendered component whose markup depends
  on `useLocalStorage`, keep the default `getInitialValueInEffect: true`. Setting it to `false`
  reads storage on the first client render, which differs from the server when a value was saved.
  Check a reload with populated storage, not only a fresh visit.
- **Every control says what it does.** A select or input without a visible label (rows of
  field / operator / value, a conjunction, a unit) gets its meaning from a caption row over the
  grid (`size="xs"`, once per group) or from the sentence it sits in (`Match [all] of the
  following conditions`), never from a placeholder alone. A select that changes the meaning of
  a whole list reads as a sentence, not as a toggle floating above the list.
- **Rows of one shape are a grid, rows of many shapes are blocks.** A list whose rows all have
  the same fields (line items, conditions, invitees) is one grid: a caption row, then one row per
  item with unlabeled inputs; the drag handle is the first thing in the row, the other controls
  (duplicate, remove) fill the last `auto` column; no per-row title, the row number lives in the
  `aria-label`s; an input most rows never
  show (a custom rate behind `Custom`) sits under its trigger in the same cell, not in a column
  of its own. Use `Input.Label labelElement="div"` for captions, keep the gap to inputs tight,
  and do not draw dividers between sortable grid rows. Give draggable rows an opaque background
  matching their parent so underlying content cannot show through while they move. Rows whose
  fields depend on the row's type (actions with per-type parameters) or that need more than one
  line of inputs are blocks: a header row (small title, remove action) above labeled inputs. One
  pattern per list. See [inputs](references/components/inputs.md#rows-of-unlabeled-inputs).
- **Tables of records are `DataGrid`s with rows one line high.** A table of records with search,
  filters, sorting or row details (orders, invoices, users) is a `DataGrid` from
  `@mantine/data-grid` (see the mantine-data-grid skill), not a `Table` with filtering written by
  hand. A cell never stacks a list whose length varies (the items of an order, tags, assignees):
  rows of uneven height are hard to scan. The cell shows a one-line summary (`3 items`, `House
  Espresso +2 more`) and the full list goes into an expandable row (`withRowExpansion`,
  `renderExpandedRow`). Plain `Table` is for small static tables (specs, a price list).
- **Progress components show progress.** `Stepper` and `Timeline` are for sequences and states
  (a wizard, a history); parts of a form that are all editable at once are sections, with a
  `Fieldset` legend when their body is a list of rows. See [fieldset](references/components/fieldset.md).
- **The thing's own fields come first.** Name, description and the one or two values that
  identify the item sit at the top as plain fields under the page title, never in a fieldset
  whose legend repeats that title; the lists and groups that configure it follow in fieldsets; a derived summary, if any, sits below them as structured text (a line,
  then bullets), never as one long sentence. See [text](references/components/text.md#derived-summaries).
- **One kind of remove per level.** Rows remove themselves with a trash `ActionIcon`; the
  container that holds the rows (a group, a section) is removed with a text button
  (`Remove group`, `variant="default"`), so two identical icons that delete different things
  never sit side by side. See [button](references/components/button.md).
- **Similar actions share one size.** `Add condition`, `Add group`, `Add action`, `Remove group`
  in one form are all the default button size; `compact-*` sizes are for dense bars (`ActionBar`,
  table rows), not for some of the form's buttons.
- **No enabled switch on a create form.** A new rule, webhook or integration is created enabled;
  enabling and disabling is an action on the saved item (a `Switch` in its list row or settings).
- **Custom inputs look like inputs.** A value picked in a modal or a popover is displayed in an
  `Input`-based component, never as a `Button` with chips under it: `PillsInput` with pills for
  several values (like `MultiSelect`), `InputBase readOnly pointer` with the value as text for one
  value (like `Select`); pills never show a single value. See [inputs](references/components/inputs.md#custom-inputs-that-open-a-picker).
- **Notifications are for short or medium messages only.** Confirm the event with a brief title
  and message; never put JSON, code, lists or other long content in the notification. When a task
  asks to show generated data on success, render it on the page and use the notification only to
  confirm completion. See [notification](references/components/notification.md).
- **Checkboxes, radios and switches in a list have no `description`.** A row that needs two
  lines or a badge is a `Checkbox.Card` / `Radio.Card`, see
  [inputs](references/components/inputs.md#lists-of-checkboxes-radios-and-switches).
- **Identity first.** When items have a key and a title, the key is the primary text of each row
  and of each selected chip; the title is secondary.
- **A switcher's options look like its target.** A menu or select that switches the current
  project, workspace or account shows in each option the leading element its target shows (the
  project's avatar or logo), so the chosen option looks like what lands in the target. Facts about
  each item (the status of its last run, a count) go after the name or on the right, never in
  place of that element. Options stay one line unless the theme's item height leaves room for two:
  a theme that fixes the item height makes a second line touch the next option.
- **Inputs sharing a row share their anatomy**: both with a description or neither, so the
  fields line up, see [inputs](references/components/inputs.md).
- **Inputs use the default font.** Monospace is for code inputs only (`JsonInput`, scripts);
  keys, slugs and URLs are regular inputs. Inline controls under a label (`SegmentedControl`,
  `Rating`, `Chip.Group`) are wrapped in a block so they do not share the line with the label,
  see [inputs](references/components/inputs.md#non-input-controls-under-a-label).
- **The input made for the data**: see [inputs](references/components/inputs.md) for the
  mapping. A plain `TextInput` is for free text only.
- **The light page is white.** In the light scheme the body, `AppShell.Main`, the navbar and the
  header use the page color, `--mantine-color-body`, which is white. Gray is never the background
  of a page or a region of it (`gray-0`, `gray-1` or `--mantine-color-surface-sunken` on the main
  area, a sidebar, a section): cards on the page are white `Surface`s with a border. Dropdowns
  (`Popover`, `Menu`, `Combobox`) have the page color, and default buttons and action icons are
  white with a border, never a gray fill. A theme that sets `surfaces.light.page` or the light
  `--mantine-color-default` to a gray turns the whole app gray; set them back to white in the
  theme.
- **Backgrounds step by one shade.** A card on a page is a `Surface` at level 0, the page color
  with a border; nested containers go one level up each, never two. Never place a bordered or filled element so that its
  label or legend sits on two different backgrounds. Inputs keep their own background
  (`--mantine-color-surface-input`, the page color in dark mode) and stay visible on every
  `Surface` level, see [surface](references/components/surface.md).
- **Neighboring boxes share one border color.** Cards, panels, list rows, clickable cards and
  group outlines drawn by hand use `--mantine-color-border`, the color of `Surface`,
  `Paper withBorder`, `Card` and `Table`. `--mantine-color-default-border` belongs to
  default-variant buttons, action icons and inputs, and many themes make it darker: a hand-built
  card with it inside a `Surface` puts two grays side by side. Only a state (selected, failed)
  changes a border's color.
- **Drop zones are tall.** A `Dropzone` is a target people drop files on: `mih={140}` (single
  file) or more, icon above two lines of text, never a one-line strip, see
  [dropzone](references/components/dropzone.md).
- **`Surface` inside forms is a layout choice.** A form sits on the page by default; a
  `Surface withBorder` card around a group of fields is used when the page shows other content
  next to the form or the user asks for cards. Blocks inside the form (a nested group, a totals
  or summary block) are never raised `Surface`s: plain text, or the default border with the
  sunken background when the block needs an edge. See
  [surface](references/components/surface.md).
- **Color carries meaning, so use little of it.** One view shows the primary color plus color
  only where it tells the user something they must tell apart (a status, an error, a category
  icon); everything else is neutral. A list where every item has its own colored badge (labels,
  people, projects) reads aggressive and the colors stop meaning anything: show an item's color
  as a small dot next to neutral text, see [badge](references/components/badge.md).
- **One color per element.** A state shown with color (a green "goal met" border, a red
  "conflict" tint) never sits on an element that takes another color in some state (a selected
  or in-range day, an active row, a checked card): on the primary fill the two colors lose
  contrast and neither reads. Show the second state without color (an icon, a check, weight,
  a dashed or dotted line in `currentColor`) or put its mark outside the element (a cell next
  to the week, a badge in a list).
- **No colored dots inside chips.** A checked `Chip` is filled with the primary color, and a
  category dot on that fill loses its contrast. Filter by category with a `Checkbox` per
  category in the category color (`color="grape"`), which doubles as the legend, or keep the
  chips plain text.
- **No yellow text or icons in light mode.** Yellow and lime are barely visible on a light
  background, even as `-text` tokens: pick orange, or
  `light-dark(var(--mantine-color-orange-text), var(--mantine-color-yellow-text))` when the
  dark scheme should stay yellow. Yellow backgrounds with dark text are fine.
- **Warnings are yellow, errors are red.** A warning level, badge or alert uses `color="yellow"`
  (filled badges get `autoContrast` for dark text); orange reads as a third, undefined severity
  next to red. A breached soft rule (overtime, an overlap the user chose, a past date they may
  keep) is a warning; red is for what blocks saving or failed. Icons and text follow the rule above.
- **Alarm colors need a threshold.** Red text or a warning icon on every value above zero (a
  +0.2% overrun) flags half the rows, and the ones that matter stop standing out. Color and icons
  mark values past a threshold that calls for action; values below it are plain text.
- **Scrolling regions use `ScrollArea`.** A panel, list, sidebar or table body with its own scroll
  uses `ScrollArea` (or `ScrollArea.Autosize` for a max height), not `overflow: auto` with the
  native scrollbar. Components that scroll by themselves (virtualized lists, `Combobox` options
  through `Combobox.Options` in a `ScrollArea.Autosize`) follow the same look.
- **Scroll the region, not the page.** When a view opens on an item inside a scrolling region (a
  log line, a list row, a message), set that region's viewport `scrollTop` to bring the item into
  view. `scrollIntoView` and `window.scrollTo` move the page as well: it opens past its header, with
  the title and the main actions off screen.
- **Every layout is checked at 390px.** Toolbars wrap by priority: the search input keeps a
  minimum width (about 200px) and takes its own row, secondary actions go into a `Menu`. Nothing
  scrolls the page sideways, and fixed or sticky bars never cover the content they belong to.
- **Columns of cards fit their cards.** A row of card columns (pipeline stages, board lanes)
  gets a minimum column width that fits a typical title on one line plus the card's details line
  (about 180px). When the columns do not fit beside a side panel, the panel moves below them
  first; if they still do not fit, the columns scroll sideways in their own `ScrollArea`. Text in
  a card wraps or truncates and never runs past the card's edge. Check 1280px as well as 390px.
- **Responsive overrides come after the base rule.** A `@media` block placed before the
  declaration it overrides loses to it (same specificity, later wins), so the grid never stacks.
  Nest the media query inside the rule or put it after. When the caption row of a grid of inputs
  is hidden on phones, every stacked input gets its own visible label.
- **Bars keep their buttons whole.** In an `ActionBar` or any floating bar, the message wraps or
  truncates and the buttons keep their full width; on phones shorten the message to a count
  ("3 sections changed").
- **Feedback never covers the bar it is about.** A notification about a failed save from a fixed
  bottom bar lands on top of that bar on phones and hides the button needed to retry. Show the
  error inline at the fields (with focus on the first one) or inside the bar; a notification, if
  any, goes to a position that does not overlap the bar.
- **A drag handle means "drag from here only".** Render a grip icon only when dragging starts
  from the handle and the rest of the item does something else (click opens it, text is
  selectable). The handle has `grab`/`grabbing` cursors; an item draggable as a whole has no
  handle and gets those cursors on the item instead. See
  [action-icon](references/components/action-icon.md).
- **Category icons** (field types, statuses, kinds) are `ThemeIcon variant="default"` with the
  icon colored by a theme color per category, see [theme-icon](references/components/theme-icon.md).
- **Status marks on a colored circle are `ThemeIcon`s.** A check or a cross on a green or red
  circle is `ThemeIcon color="green" radius="xl" autoContrast` with an outline icon
  (`IconCheck`): the glyph takes the color's contrast color, white on the darker dark-scheme
  shades. Filled icons with a cut-out glyph (`IconCircleCheckFilled`, `IconCircleXFilled`) show
  the page through the glyph, which turns black in the dark scheme.
- **Icons** come from the icon library already in the project (`@tabler/icons-react` or
  `@phosphor-icons/react`); `16` inside inputs and `md` action icons, `18` in `lg` tiles and
  buttons.
- **Styles live in CSS modules, one per component.** A `style={{ … }}` attribute, more than two
  style props on one element, or layout props on wrappers (`style={{ flex: 1, minWidth: 0 }}`)
  mean the element needs a class in `<Component>.module.css`. A component with a CSS module (or
  a test file) lives in its own folder, `TransferOwnership/TransferOwnership.tsx` next to
  `TransferOwnership.module.css`, not as two files in a flat list. One
  stylesheet shared by several components is not used. Style props are for one-off spacing
  (`mt="md"`, `gap="sm"`), not for layout.
- **No props that repeat the default.** `radius="md"` on `ThemeIcon`, `Button`, `Surface` and
  inputs, `size="sm"` on inputs, `variant="filled"` on `Button` and `Badge`, `wrap="wrap"` on
  `Group` are defaults since 9.0: leave them out.
- **One `Text` per line of text.** Mixed styles inside a line use `span` children only when the
  semantics differ (a `code`-like key next to a label); two lines are two `Text` elements with a
  class on the wrapper, not nested `Text` with `inherit`.
- **Spacing** uses theme values (`gap="sm"`, `mt="md"`), never pixel literals in props, except
  the `gap={6}` between grouped icon actions.
- **Only global CSS variables outside the component that defines them.** `--mantine-*` tokens
  are global; `--input-height-sm`, `--input-fz`, `--button-height` and other component variables
  exist only inside that component's root. Used in a layout rule (`grid-template-columns: …
  var(--input-height-sm)`) they are undefined, the whole declaration is dropped and the layout
  collapses silently. Write the value (`36px` for an `sm` input) or use `auto`.

## Components

- [inputs](references/components/inputs.md) — which input for which data, placeholders, labels, custom inputs, collected values
- [select](references/components/select.md) — when searchable, deselect, options
- [radio](references/components/radio.md) — vertical options, SegmentedControl, coupled fields
- [number-input](references/components/number-input.md) — controls, prefix, separators, clamping
- [phone-input](references/components/phone-input.md) — `defaultCountry`, value format
- [date-pickers](references/components/date-pickers.md) — `DateInput`, `DatePickerInput`,
  `YearPickerInput`, `MonthPickerInput`, `TimeInput`, ranges, limits
- [textarea](references/components/textarea.md) — autosize, limits, counters
- [rich-text-editor](references/components/rich-text-editor.md) — placeholder, toolbar, required, form wiring
- [button](references/components/button.md) — variants, loading, groups
- [action-icon](references/components/action-icon.md) — row actions, drag handles, destructive icons
- [theme-icon](references/components/theme-icon.md) — category icons with colors
- [badge](references/components/badge.md) — when a badge is right, variants
- [action-bar](references/components/action-bar.md) — one unsaved-changes bar for a page, selection actions
- [alert](references/components/alert.md) — error summary for long forms, server errors
- [surface](references/components/surface.md) — levels, borders, cards, list rows, no surfaces inside forms
- [skeleton](references/components/skeleton.md) — loading states that keep the layout
- [fieldset](references/components/fieldset.md) — when a legend works and when it does not
- [dropzone](references/components/dropzone.md) — size, texts, accepted files, previews
- [modal](references/components/modal.md) — `useModal`, forms in modals, one modal for many items, close guard, closing
- [transitions](references/components/transitions.md) — exiting elements keep their content
- [text](references/components/text.md) — hierarchy, secondary text, values, required markers
