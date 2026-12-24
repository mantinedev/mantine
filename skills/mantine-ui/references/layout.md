# Layout

App shells, navigation, data display, overlays and small screens.

## App shell and navigation

### Navigation links are `rail` or `filled`

`NavLink` defaults to the `light` variant, so every `NavLink` in app navigation gets
`variant="rail"` (or `filled`), or the theme sets it once with `NavLink.extend({ defaultProps: {
variant: 'rail' } })` when it does not set one.

The rail marks where you are among the pages of an app. A list of things the user switches
between (conversations, documents, channels) marks the current item with its background only,
rounded on all four corners: keep the rail variant's neutral background and remove the bar with
`&:where([data-active]) { box-shadow: none; }` in the item's class. Never set `border-radius` on
a rail link from a class while the bar is shown: it rounds the bar's side too, and the bar
follows the curve.

### Sidebar links have room

The page links of an app sidebar are `NavLink size="md"` with 20px icons: about 40px high, with
a wider gap between icon and label. A handful of links packed into 32px rows at the top of a
tall sidebar looks cramped. Check the rendered height: a theme class can fix the `NavLink`
height and gaps, and `size` then changes nothing.

### A search trigger is an input

A header button that opens search (`Spotlight`) is `Input component="button" pointer` with the
search icon in `leftSection`, the placeholder text as children and the shortcut (`Kbd`) in
`rightSection`. Like every input it keeps its border color on hover; do not restyle a button to
look like a field.

### A switcher's options look like its target

A menu or select that switches the current project, workspace or account shows in each option
the leading element its target shows (the project's avatar or logo), so the chosen option looks
like what lands in the target. Facts about each item (the status of its last run, a count) go
after the name or on the right, never in place of that element. Options stay one line unless the
theme's item height leaves room for two: a theme that fixes the item height makes a second line
touch the next option.

### A page header sits close to its content

The page title and its description are one block, the description (`Text size="sm"`) right under
the title; the first block of content (stat cards, a toolbar, a table) follows at `md`. `xl`
separates sections of the page, never the header from what it introduces.

## Showing data

### A progress ring shows its value, and small totals are segmented

The label of a `RingProgress` is the value only (`8`, `72%`); the caption (`of 15 min`) goes
next to or under the ring, because the label area is small and dynamic text runs into the ring.
A small total (up to about 24: minutes of a goal, lessons of a unit) is `segments={total}` so
people can count the filled parts. See [ring-progress](components/ring-progress.md).

### Stat cards use `Stat`

A metric with a label, a value, a unit and a change is `Stat` (`label`, `value`,
`prefix`/`suffix`, `diff`, `icon`): it formats the number, sizes the unit and aligns the change
with its arrow. A comparison period goes into the change, `<Stat.Diff value={8.1}>+8.1% vs last
week</Stat.Diff>` in the compound form. Never hand-build the arrow and percentage as an
`inline-flex` span inside a line of text: an inline-flex box that starts with an icon takes its
baseline from the icon and sits off the line.

### Tables of records are `DataGrid`s with rows one line high

A table of records with search, filters, sorting or row details (orders, invoices, users) is a
`DataGrid` from `@mantine/data-grid` (see the mantine-data-grid skill), not a `Table` with
filtering written by hand. A cell never stacks a list whose length varies (the items of an
order, tags, assignees): rows of uneven height are hard to scan. The cell shows a one-line
summary (`3 items`, `House Espresso +2 more`) and the full list goes into an expandable row
(`withRowExpansion`, `renderExpandedRow`). Plain `Table` is for small static tables (specs, a
price list).

### Identity first

When items have a key and a title, the key is the primary text of each row and of each selected
chip; the title is secondary.

### Columns of cards fit their cards

A row of card columns (pipeline stages, board lanes) gets a minimum column width that fits a
typical title on one line plus the card's details line (about 180px). When the columns do not
fit beside a side panel, the panel moves below them first; if they still do not fit, the columns
scroll sideways in their own `ScrollArea`. Text in a card wraps or truncates and never runs past
the card's edge. Check 1280px as well as 390px.

## Overlays and feedback

### Shortcuts with a modifier work while typing

`useHotkeys` ignores key presses inside `input`, `textarea` and `select` by default, which is
right for single-key shortcuts and wrong for app-wide ones with a modifier: Cmd+J or Cmd+K does
nothing while the focus is in a search field or a chat composer, where it often is. Pass an empty
list as the second argument for those: `useHotkeys([['mod+J', toggleColorScheme]], [])`.

### An action in a popover closes it

A button inside a `Popover.Dropdown` that opens another view (a modal, a full-screen lesson, a
page) or changes what the popover shows closes the popover: make the `Popover` controlled
(`opened` and `onChange`) and close it in the button's handler. An uncontrolled popover stays
open, and popovers sit above modals in the stacking order, so it floats over the view the
action opened. `Menu` items close their menu by themselves; a popover's buttons do not.

### Floating elements anchored to a fixed element use the fixed strategy

A `Popover`, `Menu`, `Tooltip` or `Combobox` whose target sits inside a `position: fixed`
container (a sticky header, a floating action bar) gets `floatingStrategy="fixed"` (or
`withinPortal={false}` so it renders inside the fixed container). With the default absolute
strategy the dropdown is positioned against the document and drifts away from its target as the
page scrolls.

### Tooltips in a row share a group

Icon buttons with tooltips next to each other (header actions, a toolbar) are wrapped in one
`Tooltip.Group`: moving from one button to the next opens the next tooltip at once instead of
replaying the open delay and animation.

### Exiting elements keep their content

A closing `ActionBar`, `Modal`, `Drawer` or notification renders a snapshot of its last open
content until the transition ends; state is cleared in `onExitTransitionEnd`, never in
`onClose`. See [transitions](components/transitions.md).

### Notifications are for short or medium messages only

Confirm the event with a brief title and message; never put JSON, code, lists or other long
content in the notification. When a task asks to show generated data on success, render it on
the page and use the notification only to confirm completion. See
[notification](components/notification.md).

### Bars keep their buttons whole

In an `ActionBar` or any floating bar, the message wraps or truncates and the buttons keep their
full width; on phones shorten the message to a count ("3 sections changed").

### Feedback never covers the bar it is about

A notification about a failed save from a fixed bottom bar lands on top of that bar on phones
and hides the button needed to retry. Show the error inline at the fields (with focus on the
first one) or inside the bar; a notification, if any, goes to a position that does not overlap
the bar.

## Scrolling and small screens

### Every layout is checked at 390px

Toolbars wrap by priority: the search input keeps a minimum width (about 200px) and takes its
own row, secondary actions go into a `Menu`. Nothing scrolls the page sideways, and fixed or
sticky bars never cover the content they belong to.

### Scrolling regions use `ScrollArea`

A panel, list, sidebar or table body with its own scroll uses `ScrollArea` (or
`ScrollArea.Autosize` for a max height), not `overflow: auto` with the native scrollbar.
Components that scroll by themselves (virtualized lists, `Combobox` options through
`Combobox.Options` in a `ScrollArea.Autosize`) follow the same look.

### Scroll the region, not the page

When a view opens on an item inside a scrolling region (a log line, a list row, a message), set
that region's viewport `scrollTop` to bring the item into view. `scrollIntoView` and
`window.scrollTo` move the page as well: it opens past its header, with the title and the main
actions off screen.
