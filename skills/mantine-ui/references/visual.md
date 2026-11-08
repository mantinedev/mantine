# Visual

Text, surfaces, color, badges, icons and sizes.

## Text

### Secondary text

Secondary text (hints, counters, captions, summary labels) is smaller (`size="sm"` or
`size="xs"`), never `c="dimmed"`. Important values (headline numbers, titles) use
`c="var(--mantine-color-bright)"`.

### A dialog title outweighs its labels

The title of a `Modal` or `Drawer` is the strongest text in it. Mantine renders it at regular
weight, lighter than medium or semibold field labels, so a dialog with a form reads upside down.
Give the title the heading font and weight in the theme (`Modal.extend({ classNames: { title:
classes.modalTitle } })` and the same for `Drawer`, with `font-weight:
var(--mantine-font-weight-bold)`), unless the theme already does.

### Short values never break across lines

A date (`Dec 1`), a time, a duration (`1m 51s`), a count with its unit (`2,000 min`) stays on
one line: join its parts with a non-breaking space (` `) or wrap it in an element with
`white-space: nowrap`. Check every line of secondary text at the narrowest width it is shown at
(a sidebar, a phone).

### Trailing values in repeated rows align at the end

Prices, amounts, counts and similar right-side values share a right/end edge across the list,
regardless of their digit count; use `text-align: end` and tabular numerals rather than leaving
each value start-aligned in an auto-width column. See
[text](components/text.md#trailing-values-in-rows).

### Summary values do not inherit label emphasis

In a label/value card, keep ordinary dates, counts and amounts at regular weight and the same
readable size as their labels; reserve larger or stronger type for a deliberate headline total.
See [text](components/text.md).

### Text in a dropdown matches its items

A user block at the top of a user menu (name and email), a header or a footer inside a `Menu` or
`Popover` uses the menu items' font size for its main line and one step smaller for the
secondary line. Themes change the item size (Mantine uses `sm`; some presets set `md` in their
`Menu` classes), so read it from the theme. `Menu.Label` is a small section caption, not a place
for the user's name.

### Dynamic text keeps its footprint

Hover/focus details that replace helper text do not switch from larger wrapping copy to smaller
copy when their line counts are uncertain: the next section will jump. Keep the typography
consistent and reserve enough lines for both states, or keep the instruction visible and put
details in a separate reserved area. Check the narrow layout. See
[text](components/text.md#dynamic-helper-text).

## Surfaces, borders and separators

### The light page is white

In the light scheme the body, `AppShell.Main`, the navbar and the header use the page color,
`--mantine-color-body`, which is white. Gray is never the background of a page or a region of it
(`gray-0`, `gray-1` or `--mantine-color-surface-sunken` on the main area, a sidebar, a section):
cards on the page are white `Surface`s with a border. Dropdowns (`Popover`, `Menu`, `Combobox`)
have the page color, and default buttons and action icons are white with a border, never a gray
fill. A theme that sets `surfaces.light.page` or the light `--mantine-color-default` to a gray
turns the whole app gray; set them back to white in the theme.

### Backgrounds step by one shade

A card on a page is a `Surface` at level 0, the page color with a border; nested containers go
one level up each, never two. Never place a bordered or filled element so that its label or
legend sits on two different backgrounds. Inputs keep their own background
(`--mantine-color-surface-input`, the page color in dark mode) and stay visible on every
`Surface` level, see [surface](components/surface.md).

### Neighboring boxes share one border color

Cards, panels, list rows, clickable cards and group outlines drawn by hand use
`--mantine-color-border`, the color of `Surface`, `Paper withBorder`, `Card` and `Table`.
`--mantine-color-default-border` belongs to default-variant buttons, action icons and inputs,
and many themes make it darker: a hand-built card with it inside a `Surface` puts two grays side
by side. Only a state (selected, failed) changes a border's color.

### Separators are Dividers

A line between the rows of a summary, between a list and its total or between parts of a card is
a `Divider` placed between the rows (`variant="dashed"` for a dashed line). A `border-top` on
each cell of a row draws the line in pieces, and cells of different heights (a large total next
to its label) put the pieces at different heights.

### Emphasis survives the dark scheme

An element highlighted in the light scheme (a featured plan, a keynote, a selected card) keeps a
visible highlight in the dark one. A dark fill that stands out on a white page is close to the
dark page color, and the most important card becomes the least visible. Give the highlight its
own dark-scheme value (the primary filled color, or a surface lighter than the page) and look at
it in the dark scheme.

## Color

### Color carries meaning, so use little of it

One view shows the primary color plus color only where it tells the user something they must
tell apart (a status, an error, a category icon); everything else is neutral. A list where every
item has its own colored badge (labels, people, projects) reads aggressive and the colors stop
meaning anything: show an item's color as a small dot next to neutral text, see
[badge](components/badge.md).

### One color per element

A state shown with color (a green "goal met" border, a red "conflict" tint) never sits on an
element that takes another color in some state (a selected or in-range day, an active row, a
checked card): on the primary fill the two colors lose contrast and neither reads. Show the
second state without color (an icon, a check, weight, a dashed or dotted line in `currentColor`)
or put its mark outside the element (a cell next to the week, a badge in a list).

### No colored dots inside chips

A checked `Chip` is filled with the primary color, and a category dot on that fill loses its
contrast. Filter by category with a `Checkbox` per category in the category color
(`color="grape"`), which doubles as the legend, or keep the chips plain text.

### No yellow text or icons in light mode

Yellow and lime are barely visible on a light background, even as `-text` tokens: pick orange,
or `light-dark(var(--mantine-color-orange-text), var(--mantine-color-yellow-text))` when the
dark scheme should stay yellow. Yellow backgrounds with dark text are fine.

### Warnings are yellow, errors are red

A warning level, badge or alert uses `color="yellow"` (filled badges get `autoContrast` for dark
text); orange reads as a third, undefined severity next to red. A breached soft rule (overtime,
an overlap the user chose, a past date they may keep) is a warning; red is for what blocks
saving or failed. Icons and text follow the rule above.

### Alarm colors need a threshold

Red text or a warning icon on every value above zero (a +0.2% overrun) flags half the rows, and
the ones that matter stop standing out. Color and icons mark values past a threshold that calls
for action; values below it are plain text.

### Red only on the action

Danger zones and delete rows keep the default border and background; red appears on the
destructive button label or icon and on the confirm button in the modal, never on a container
border, background or title. See
[surface](components/surface.md#danger-zones-and-destructive-areas).

### Disabled controls use the theme's opacity

Prefer `opacity: var(--mantine-disabled-opacity)` (from `theme.disabledOpacity`) instead of a
hard-coded gray or opacity. Keep the appropriate foreground for the immediate surface before
applying opacity: disabled text inside a filled selected row needs its contrast color, not the
default page text color.

## Badges, icons and images

### Words on a pill are a Badge

Status words and counts on cards (`Sold out`, `38 left`, `Opening keynote`) are `Badge`s, never
a `span` styled as a pill. A hand-made pill misses the theme's case, size, radius and dark
colors, and the page ends up with two badge styles. See [badge](components/badge.md).

### Status marks on a colored circle are `ThemeIcon`s

A check or a cross on a green or red circle is `ThemeIcon color="green" radius="xl"
autoContrast` with an outline icon (`IconCheck`): the glyph takes the color's contrast color,
white on the darker dark-scheme shades. Filled icons with a cut-out glyph
(`IconCircleCheckFilled`, `IconCircleXFilled`) show the page through the glyph, which turns
black in the dark scheme.

### Category icons

Category icons (field types, statuses, kinds) are `ThemeIcon variant="default"` with the icon
colored by a theme color per category, see [theme-icon](components/theme-icon.md).

### Icons

Icons come from the icon library already in the project (`@tabler/icons-react` or
`@phosphor-icons/react`); `16` inside inputs and `md` action icons, `18` in `lg` tiles and
buttons.

### People are Avatars with a fallback

A person's photo in a list, a header or a byline is `Avatar src={photo} name={name}
color="initials"`: it shows the photo, and initials on a color picked from the name when there
is no photo or it fails to load. A large photo on a card is an `Image` with a placeholder of the
same size (the initials on a theme color) for people without a photo, so cards with and without
photos keep one height.

## Sizes

### Icon-only actions

Icon-only actions are `ActionIcon variant="default"`. In a row they take the row's size (the
same `size` as the tile or input next to them), grouped with `gap={6}`. A destructive icon
action keeps the default variant and colors only the icon:
`color="var(--mantine-color-red-text)"`.

### Everything in one row shares one size

A `ThemeIcon`, a drag handle and the action icons of a list row are all `size="lg"` (or all
`size="md"`); a control next to an input is `size="input-sm"`. Mixed sizes with the same visual
style read as a mistake. Inputs and buttons in one toolbar or filter row share one size the same
way: a search next to selects and date inputs, a button next to inputs. When one control in the
row has a size set for it (the `DataGrid` toolbar search takes the grid's control size), give
the others the same size.

### Similar actions share one size

`Add condition`, `Add group`, `Add action`, `Remove group` in one form are all the default
button size; `compact-*` sizes are for dense bars (`ActionBar`, table rows), not for some of the
form's buttons.

### Buttons never shrink

Buttons never shrink in a row with text: the text block flexes, the button keeps its width.
