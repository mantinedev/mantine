---
name: mantine-ui
description: >
  Visual and component decisions for interfaces built with Mantine. Use this skill whenever you
  write or change UI with Mantine components, together with the task-specific skill (mantine-form,
  mantine-combobox, mantine-theming): (1) choosing the component for a piece of data (phone, date,
  period, amount, count, code), (2) button and action variants, icon-only actions, (3) text
  hierarchy, hints and placeholders, (4) cards, surfaces, fieldsets, backgrounds and nesting,
  (5) lists of repeated rows with add/remove actions, (6) icons, badges, sizes and spacing,
  (7) modals and drawers, or (8) reviewing generated UI for consistency with the Mantine look.
---

# Mantine UI Skill

Written for Mantine 10.x. The principles below apply to every component you render. The details
live in reference files: read the topic file and the component file before you write that part
of the UI. Two steps at the end are not optional: the checker and the review pass.

## Before you hand back

1. **Run the checker** from the project root and fix what it reports:
   `node <this skill's folder>/scripts/check.mjs src` (in a project with skills installed under
   `.claude/skills`: `node .claude/skills/mantine-ui/scripts/check.mjs src`). It reads the code
   for the rules that can be checked mechanically. Fix every error and every warning that
   applies, then run it again.
2. **Do the review pass** in [references/review.md](references/review.md): screenshots of every
   section and every state in light, dark and at 390px, reviewed against its checklist, by a
   fresh subagent when you can start one. Checking that features work is not this pass.

## Principles

- **Use the component made for the thing.** Status words and counts are `Badge`s, metrics are
  `Stat`s, status marks and category icons are `ThemeIcon`s, separators are `Divider`s, people
  are `Avatar`s with an initials fallback, small counts are `NumberInput controlsPosition="sides"`,
  progress toward a small total is a segmented `RingProgress`,
  tables of records are `DataGrid`s, app navigation is `NavLink variant="rail"`, a search trigger
  is `Input component="button"`. Never rebuild one of them from a `div` or `span` and CSS: the
  copy misses the theme's case, sizes, radius and dark colors, and the page gets two styles of
  one thing.
- **Configure components, do not restyle their insides.** Change a component with its props and
  the theme. Never set `display`, `height` or `padding` on a component's root through a class to
  change how it lays out its content; show and hide it with `hiddenFrom` / `visibleFrom`. See
  [code](references/code.md#show-and-hide-with-hiddenfrom-and-visiblefrom).
- **One filled action, everything else default.** One primary action per view is the default
  `filled` button. Every other action is `variant="default"`. The `light` and `subtle` variants
  are never used, on any component: not on buttons, badges, action icons, theme icons or
  navigation, and not through their CSS variables either (`--mantine-primary-color-light`,
  `--mantine-color-<name>-light`, `-light-color`, `-light-hover`): a selected or current item is
  marked with a check icon, a border or the filled color, never a light tint.
- **Hierarchy by size and weight.** Secondary text (hints, captions, summary labels) is smaller
  (`size="sm"` or `size="xs"`), never `c="dimmed"`. Important values (titles, headline numbers)
  use `var(--mantine-color-bright)`. Every title outweighs the labels under it, dialog titles
  included. See [visual](references/visual.md#text).
- **Little color, and only with meaning.** The primary color plus color where it tells the user
  something (a status, an error, a category). Warnings are yellow, errors red. See
  [visual](references/visual.md#color).
- **A white light page, surfaces one step apart, one border color.** In the light scheme the page
  and every region of it are white; cards are bordered `Surface`s; nested containers step one
  shade; hand-built boxes use `--mantine-color-border`. Anything highlighted in the light scheme
  stays visible in the dark one. See [visual](references/visual.md#surfaces-borders-and-separators).
- **Things in one row line up.** Controls in a row share one size. Inputs in a row share their
  anatomy: all with a `description` or none, including descriptions that appear only for some
  values. Errors grow downward and never move neighbors. See
  [forms](references/forms.md#rows-and-spacing).
- **Forms ask only what they need and say only what helps.** Required fields have the red
  asterisk and optional fields have no marker. Every input has a placeholder. Validation runs on
  submit, and the submit button is never disabled. A `Fieldset` holds a group, never a pair. See
  [forms](references/forms.md).
- **Rows of one shape are a grid.** Repeated rows with the same fields (line items, attendees,
  conditions) are one grid: a caption row of `Input.Label labelElement="div"` per column, then
  unlabeled inputs with `aria-label`s. See [forms](references/forms.md#lists-of-rows).
- **Spacing groups things.** Fields of a group sit closer than the groups; a page header sits
  close to what it introduces; `xl` separates sections. See [forms](references/forms.md#rows-and-spacing).
- **Values read whole.** Dates, times, durations and counts with units never break across lines;
  trailing values in repeated rows align at the end. See [visual](references/visual.md#text).
- **Small screens are designed, not squeezed.** Every layout is checked at 390px and nothing
  scrolls the page sideways. Regions scroll in `ScrollArea`s; dropdowns of elements inside fixed
  bars use `floatingStrategy="fixed"`. See [layout](references/layout.md).
- **Code keeps the theme.** Styles live in one CSS module per component; spacing uses theme
  values; props that repeat a default are left out. See [code](references/code.md).
- **Demo data stays current.** Dates in mock data are computed from today, so the demo never
  expires; photos load from real URLs and the people without one show the placeholder. See
  [code](references/code.md#mock-data-is-relative-to-today).

## References: read when

- [forms](references/forms.md): before writing any form, a field, a group of fields or a list
  of rows; choosing an input for a piece of data.
- [layout](references/layout.md): app shell, navigation, page headers, data display (stats,
  tables, card columns), overlays, notifications, scrolling and small screens.
- [visual](references/visual.md): text styles, surfaces, borders, separators, color, badges,
  icons, avatars and sizes.
- [code](references/code.md): CSS modules, responsive rules, showing and hiding, default props,
  mock data.
- [review](references/review.md): the review pass and its checklist, at the end of the work.

One file per component, read before using that component:

- [inputs](references/components/inputs.md): which input for which data, placeholders, labels, custom inputs, collected values
- [select](references/components/select.md): when searchable, deselect, options
- [radio](references/components/radio.md): vertical options, SegmentedControl, coupled fields
- [number-input](references/components/number-input.md): small counts, controls, prefix, separators, clamping
- [phone-input](references/components/phone-input.md): `defaultCountry`, value format
- [date-pickers](references/components/date-pickers.md): `DateInput`, `DatePickerInput`,
  `YearPickerInput`, `MonthPickerInput`, `TimeInput`, ranges, limits
- [textarea](references/components/textarea.md): autosize, limits, counters
- [rich-text-editor](references/components/rich-text-editor.md): placeholder, toolbar, required, form wiring
- [button](references/components/button.md): variants, loading, groups
- [action-icon](references/components/action-icon.md): row actions, drag handles, destructive icons
- [theme-icon](references/components/theme-icon.md): category icons with colors
- [badge](references/components/badge.md): when a badge is right, variants, case
- [action-bar](references/components/action-bar.md): one unsaved-changes bar for a page, selection actions
- [alert](references/components/alert.md): error summary for long forms, server errors
- [surface](references/components/surface.md): levels, borders, cards, list rows, no surfaces inside forms
- [skeleton](references/components/skeleton.md): loading states that keep the layout
- [ring-progress](references/components/ring-progress.md): value-only labels, segments for small totals
- [fieldset](references/components/fieldset.md): when a legend works and when it does not
- [dropzone](references/components/dropzone.md): size, texts, accepted files, previews
- [modal](references/components/modal.md): `useModal`, forms in modals, titles, one modal for many items, close guard, closing
- [transitions](references/components/transitions.md): exiting elements keep their content
- [text](references/components/text.md): hierarchy, secondary text, values, required markers
