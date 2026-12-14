---
name: mantine-calendar
description: >
  Build custom calendars and date pickers with @mantine/dates: per-day content and states,
  your own selection rules, custom periods and display-only calendars. Use this skill when:
  (1) a calendar shows data per day (prices, free slots, event dots, activity heatmap),
  (2) days are unavailable with a reason, or a range must not cross booked days,
  (3) the selection is not a plain date, dates or range (stays, fixed-length periods, fiscal
  quarters, week or custom-period pickers), (4) a calendar sits next to time slots, presets or
  a toolbar, or (5) any task involving Calendar, useCalendar, getDayProps, renderDay,
  excludeDate, getMonthControlProps, Month, Day, CalendarHeader or PickerControl.
---

# Mantine Calendar Skill

Written for Mantine 10.x. Upgrading code written for 9.x: see [Coming from 9.x](#coming-from-9x).

## Overview

`@mantine/dates` has two layers. Pickers (`DatePicker`, `WeekPicker`, `MonthPicker`,
`QuarterPicker`, `YearPicker` and their `*Input` versions) own a selected value. `Calendar`
renders the same grid, header and levels with no selection at all: clicking a day does nothing
until you say what it does. Everything custom is built from three levers on either layer:

- **per-cell props**: `getDayProps`, `getMonthControlProps`, `getYearControlProps` return props for
  one cell (state flags, handlers, `style`, `className`, `data-*`, `aria-*`);
- **cell content**: `renderDay` (and functions passed to the `*Format` props) replace the label;
- **displayed period**: `date`/`onDateChange`, `level`/`minLevel`/`maxLevel` or a `useCalendar`
  controller decide which month, year or decade is on screen.

Load the `mantine-ui` skill with this one: it decides which ready input fits a form field
(`MaskedDateInput` for typed dates, `DatePickerInput type="range" numberOfColumns={2}` for
periods). This skill covers what those inputs do not do out of the box.

## Pick the right building block

Start from the highest row that fits and decorate it; go lower only when the selection model
itself differs.

| Need | Use |
|---|---|
| A date, several dates or a range, inline | `DatePicker` with `type="default" \| "multiple" \| "range"` |
| The same in an input with a dropdown | `DatePickerInput` (controller: `useDatePickerInput`) |
| Whole weeks, months, calendar-year quarters or years | `WeekPicker`, `MonthPicker`, `QuarterPicker`, `YearPicker` and their `*Input` versions |
| Fiscal quarters in a compact dropdown | Grouped `Select` with `FY2027 Q1` labels, month spans and unavailable/in-progress states; see [fiscal quarter dropdown](references/patterns.md#fiscal-quarter-dropdown) |
| Date and time | `DateTimePicker` (input), `InlineDateTimePicker` (inline) |
| A short strip of days (next 7 days) | `MiniCalendar` (`numberOfDays`, single date only) |
| Time slots for a picked day | `TimeGrid` (`data` from `getTimeRange` or your API) |
| Month grid with your own selection rules, or display only | `Calendar` (+ `useCalendar` for an outside toolbar) |
| One month grid without header and navigation (year overview, heatmap) | `Month` |
| Header with previous/next and a label for your own grid | `CalendarHeader` |
| A button for one period in a custom grid (sprint, 4-4-5 period, fiscal grid requiring calendar navigation) | `PickerControl` |
| Weekday names row, a single day cell | `WeekdaysRow`, `Day` |
| Submit a custom picker's value with a native form | `HiddenDatesInput` |

`Calendar` takes the grid props of `DatePicker` (levels, columns, formats, `getDayProps`,
`renderDay`, `excludeDate`, `minDate`/`maxDate`) plus `static`, but not `type`, `value`,
`onChange`, `presets` or `allowDeselect`: selection is yours.

`QuarterPickerInput` already handles **calendar-year** quarters. Its year level and values are
calendar-based, so changing a cell's label does not turn the year into April–March FY2027. For a
fiscal quarter chosen from a dashboard filter, a grouped `Select` is simpler than a hand-built
popover or a re-labelled `QuarterPickerInput`. Use `PickerControl` and `CalendarHeader` only when
the quarter picker itself must be an interactive grid.

## How dates are represented

- Every value is a string: `YYYY-MM-DD` (`DateStringValue`) or `YYYY-MM-DD HH:mm:ss` with time.
  Props accept `Date` objects too, but `onChange`, `onDateChange`, `getDayProps`, `renderDay` and
  `excludeDate` always receive strings. Strings carry no timezone: `2026-03-08` is the 8th
  wherever the user is.
- Same-format strings compare correctly as strings (`date >= start && date <= end`), which is
  the cheapest range test inside per-cell callbacks.
- Do arithmetic and formatting with `dayjs` (a required peer dependency) and convert back with
  `.format('YYYY-MM-DD')` or `toDateString(value)`. Never `new Date('2026-03-08')`: it parses as
  UTC midnight and lands on the 7th west of UTC. `dayjs('2026-03-08')` parses as local midnight.
- Data from an API keyed by ISO timestamps is re-keyed to `YYYY-MM-DD` once, when it arrives
  (`dayjs(iso).format('YYYY-MM-DD')`, which is the user's local day). The package has no timezone
  setting; when days must follow a venue's timezone, compute the date strings server-side or with
  the dayjs `utc`/`timezone` plugins before they reach the calendar.
- `DatesProvider settings={{ locale, firstDayOfWeek, weekendDays, consistentWeeks, labelSeparator,
  submitButtonLabel }}` sets app-wide defaults; component props of the same names override them.
  Defaults: `locale: 'en'`, `firstDayOfWeek: 1` (Monday), `weekendDays: [0, 6]`,
  `consistentWeeks: true` (every month shows 6 rows). A locale needs `import 'dayjs/locale/de'`;
  every `*Format` prop also accepts a function `(date) => ReactNode`, so `Intl.DateTimeFormat` can
  replace locale imports.
- Week values are the first day of the week per `firstDayOfWeek`; quarter values are the first day
  of the quarter (`getQuarterStart`); month values are the first day of the month.

## Customization hooks

| Hook | Where | What it is for |
|---|---|---|
| `getDayProps(date)` | `Calendar`, all day pickers, `Month`, `MiniCalendar` | `selected`, `inRange`, `firstInRange`, `lastInRange`, `onClick`, `onMouseEnter`, `onFocus`, `style`, `className`, `data-*`, `aria-*` for one day |
| `renderDay(date)` | `Calendar`, day pickers, `Month`, `Day` | Day content (number + price, dots, icon). Not on `MiniCalendar` |
| `excludeDate(date)` | `Calendar`, day pickers, `Month` | Disables a day: not clickable, skipped by arrow keys |
| `minDate` / `maxDate` | everywhere | Disables days and controls outside, disables previous/next at the edges |
| `getDayAriaLabel(date)` | `Calendar`, day pickers, `Month`, `MiniCalendar` | Accessible name of a day; defaults to `D MMMM YYYY` |
| `getMonthControlProps(date)` / `getYearControlProps(date)` | `Calendar`, `DatePicker`, `MonthPicker`, `YearPicker`, … | Same as `getDayProps` for year and decade levels; `children` replaces the label |
| `getQuarterControlProps(date)` | `QuarterPicker`, `QuarterPickerInput` | Same for quarters |
| `getWeekControlProps(weekStart)` | `WeekPicker`, `WeekPickerInput` | Props for week-number buttons (disable a week, `aria-label`) |
| `date` + `onDateChange` | `Calendar`, pickers, `MiniCalendar` | Controlled displayed month: load data for it, jump to a month |
| `level` / `defaultLevel` / `minLevel` / `maxLevel` / `onLevelChange` | `Calendar`, pickers | Which of `'month' \| 'year' \| 'decade'` is shown and reachable |
| `onMonthSelect` / `onYearSelect`, `onMonthMouseEnter` / `onYearMouseEnter` | `Calendar` | Clicks and hovers on month/year controls (selection at year level with `minLevel="year"`) |
| `controller` from `useCalendar()` | `Calendar`, `DatePicker`, `WeekPicker`, `MonthPicker`, `QuarterPicker`, `YearPicker` | Drive the displayed date and level from your own toolbar |
| `static` | `Calendar`, `Month`, `Day` | Display only: days render as `div`, no keyboard, no grid role |
| `numberOfColumns`, `columnsToScroll`, `hideOutsideDates` | `Calendar`, pickers | Several months side by side; pickers hide outside days when columns > 1, `Calendar` does not |
| `presets` | pickers and picker inputs | `{ value, label }[]` beside the calendar; a preset also moves the view to its first date |
| `withCellSpacing={false}`, `highlightToday`, `withWeekNumbers`, `fullWidth`, `size` | `Calendar`, pickers | Connected ranges, today border, week numbers, stretch to container, cell size `xs`–`xl` |
| `classNames` / `styles` with `day`, `monthCell`, `monthRow`, `calendarHeader`, … | `Calendar`, pickers | Styles API, see [api](references/api.md#styles-api) |

### How the props merge (read before returning objects from getDayProps)

Inside the grid, a day is rendered as `<Day disabled={excluded or out of min/max} {...getDayProps(date)} />`,
and pickers compute their own `selected`/`inRange` first and spread your `getDayProps` after them.
Your object wins on every key it contains, **including keys whose value is `undefined`**. Handlers
are the exception: your `onClick`, `onMouseEnter` and `onKeyDown` run first, then the built-in ones
(selection, keyboard navigation) still run. The same holds for `getMonthControlProps`,
`getYearControlProps` and `MiniCalendar`'s `getDayProps`.

## Decorate a picker

When the selection is a plain date, dates or range, keep the picker and add data to the cells:

```tsx
import dayjs from 'dayjs';
import { useState } from 'react';
import { Indicator } from '@mantine/core';
import { DatePicker } from '@mantine/dates';

interface DeliveryDatePickerProps {
  closedDays: Set<string>;
  eventCounts: Map<string, number>;
}

function DeliveryDatePicker({ closedDays, eventCounts }: DeliveryDatePickerProps) {
  const [value, setValue] = useState<string | null>(null);

  return (
    <DatePicker
      value={value}
      onChange={setValue}
      minDate={dayjs().format('YYYY-MM-DD')}
      excludeDate={(date) => closedDays.has(date)}
      renderDay={(date) => (
        <Indicator size={6} offset={-4} disabled={!eventCounts.has(date)}>
          <div>{dayjs(date).date()}</div>
        </Indicator>
      )}
      getDayAriaLabel={(date) => {
        const count = eventCounts.get(date);
        const label = dayjs(date).format('D MMMM YYYY');
        return count ? `${label}, ${count} deliveries scheduled` : label;
      }}
    />
  );
}
```

## Own the selection with Calendar

When the rules differ (a stay whose checkout may fall on a booked night, a period of fixed length,
at most three dates), render `Calendar` and derive every day's state from your own value:

```tsx
import { useState } from 'react';
import { Calendar } from '@mantine/dates';

function UpToThreeDates() {
  const [selected, setSelected] = useState<string[]>([]);

  const toggle = (date: string) =>
    setSelected((current) =>
      current.includes(date)
        ? current.filter((item) => item !== date)
        : current.length < 3
          ? [...current, date]
          : current
    );

  return (
    <Calendar
      getDayProps={(date) => ({
        selected: selected.includes(date),
        onClick: () => toggle(date),
      })}
    />
  );
}
```

Keyboard navigation, focus handling, levels and month switching keep working: they belong to
`Calendar`, not to the selection. For hover previews, add `onMouseEnter` and `onFocus` per day
and `onMouseLeave` on the `Calendar` root. Complete versions: [patterns](references/patterns.md).

## Rules

- **Disable with `excludeDate`, never with `disabled` in `getDayProps`.** A `disabled` key
  in the returned object replaces the result of `excludeDate`, `minDate` and `maxDate` for that
  day: `{ disabled: isClosed || undefined }` re-enables every past day. The same goes for
  `selected` and `inRange` in pickers: return those keys only when you mean to replace the
  picker's own state, and build objects without keys for "no change".
- **A disabled day cannot explain itself.** Disabled buttons get no hover or focus, so a
  tooltip on them never shows. When users need the reason ("Closed for inventory"), keep the day
  enabled with `aria-disabled` and a `data-*` attribute for the look, ignore its click in your
  handler, show the reason in text near the calendar on hover/focus/click, and put it in
  `getDayAriaLabel`. This works with `Calendar` (you own the click); a picker would still select it.
- **Range rules that pickers do not enforce are yours.** `type="range"` happily spans excluded
  days and has no maximum length. Limit the second pick while the first is set
  (`excludeDate` that reads `value[0]`), and validate the completed range in `onChange`: reject it
  by setting a new value (`[clickedDate, null]` or `[null, null]`), not by ignoring the call.
- **A pending first pick never traps the user.** While the second end is pending, a click on a
  day that cannot end the range but is a valid start starts a new range there (`[clickedDate,
  null]`), and a click before the first day picks backwards. Limits on the second pick shade days
  instead of disabling them when disabling would leave no way to choose another start.
- **Every limit and every cell look is explained next to the calendar.** A maximum length,
  minimum stay or quota that disables days is stated as text while it applies ("Up to 366
  days"). Every look a cell can take (crossed out, dimmed, outlined, shaded, marked) has a legend
  entry, and each legend swatch looks exactly like the cell. Keep the full legend visible before
  selection, including states that appear only while a range is being chosen. Markers you add
  never reuse a built-in look (the today border, selected, in-range, weekend): drop
  `highlightToday` or pick another style. States that must be told apart differ by more than
  the dash pattern of a 1px border.
- **Unavailable dates stay distinguishable from past dates.** If booked or closed days have a
  meaningful state, give them visible content and a distinct surface in both color schemes rather
  than relying on the disabled opacity alone. Join consecutive unavailable cells only within the
  visible month and week row; hidden outside-month dates must not flatten a visible edge.
- **A range preview reads as one period.** With `withCellSpacing={false}`, mark every day between the
  endpoints `inRange` for hover and keyboard-focus previews, not just the endpoints. Keep any
  invalid-checkout styling off days inside that preview; the range's fill should remain continuous.
- **Rules about the picked range show their error when the range is completed.** Validate in
  `onChange` and show the error right away; a summary (working days, total price, balance) never
  shows totals for a value that will be rejected on submit.
- **Icons keep their meaning in both color schemes.** An icon that shows light or intensity
  (moon phase, fill level) never paints the bright part with the dark ink of light mode; check
  the legend and cells in both schemes. In a data-dense calendar, use a small monochrome,
  data-driven SVG in `currentColor` for a changing measure such as moon phase; colorful emoji
  dominate the day number and vary by platform. Keep the secondary number quieter than the date.
- **Separate the measure from the booking state.** A moon, price or activity mark describes the
  day; availability belongs on the cell. For several states, prefer restrained neutral textures,
  surfaces and outlines (for example, a hatch for allocated, a muted fill for maintenance and
  an inset outline for your request), reserving the primary fill for selection. In a dense
  multi-status month, start with the default day size: put tiny teammate or event dots at the
  bottom of the cell instead of making every day taller, and use a short edge mark for a blackout
  rather than a full-cell hatch. A 1px inset status border is usually enough; reserve a stronger
  ring for keyboard focus. Give states distinguishable fill, marks or contrast as well as border
  styles, not just different 1px dash patterns. Match every state in the legend and both color
  schemes. See [unavailable days with reasons](references/patterns.md#unavailable-days-with-reasons).
- **A year overview is an overview, not twelve full-size calendars.** Set the month grid's
  breakpoints against the space left after any adjacent detail panel: a four-column desktop
  overview must still fit four small `Month` grids beside that panel, not switch to two columns
  just because the viewport is narrower than an unrelated breakpoint. Use `size="xs"`, short
  weekday labels, restrained month spacing and equal-width columns; check the narrowest column
  with real month names and six-row months. `fullWidth` stretches each `Month` to its column;
  avoid it when that makes individual day cells oversized. A day with no activity remains
  unfilled (and is not a fifth shaded level); only positive amounts receive the four shades in
  the legend. Do not hide the day number on an empty day. On phones the interactive week picker
  comes before twelve months, or the overview gets shorter (fewer months, collapsible).
- **Dense activity details should be scannable, not a miniature data table.** Keep overview stats
  in a quiet, consistent text scale so they do not push the months down. Beside the heatmap, a
  picker and its selected-week detail are peers; avoid an extra titled card and nested dividers
  unless the host interface actually calls for that separation. For each workout, show the type
  and distance together, with duration and pace as secondary text below; this stays legible in a
  narrow detail column. If days use marks for multiple workout types, make the types differ by
  shape or fill as well as giving them a matching legend. Ensure a goal mark remains visible on
  the selected week, where the entire row receives the primary fill.
- **Stacked layouts keep the task order.** When panels stack on phones, the control a user must
  use first comes first, and an error caused by a click appears next to the clicked control.
- **A dashboard period filter is a compact row of peer controls.** Put the mode in an
  `Input.Wrapper label="Period type" labelElement="div"` with a
  `SegmentedControl aria-label="Period type" fullWidth`, followed by one labeled period input and
  a labeled comparison `Select`. Switch the period control between
  `DatePickerInput type="range"`, `MonthPickerInput`
  and a grouped fiscal-quarter `Select`; keep the three slots aligned and the selected-period
  summary in plain text immediately below. When the host page supplies the title, do not wrap
  this toolbar in another titled card or add a separate heading. Stack the slots at a narrow
  **container** width, not just at a narrow viewport width, so an embedded dashboard panel works.
  See [fiscal quarter dropdown](references/patterns.md#fiscal-quarter-dropdown).
- **Content added by `renderDay` is invisible to screen readers.** Each day has an
  `aria-label`, which overrides its content. Every price, count or status you render must also be
  in `getDayAriaLabel`.
- **Day content fits the cell and follows its state.** Days are fixed squares (36px at `sm`).
  Small dots or edge marks fit inside the default square with absolute positioning; only a real
  second line of content needs a taller `day` via `classNames`/`styles` or a larger `size`. Text and
  dots inside a day use `currentColor`, `inherit` and smaller `font-size` instead of their own
  colors, so they stay readable on the filled background of selected days. Pass
  `weekendDays={[]}` when your cells carry their own color coding (weekends are red by default).
- **Disabled dates inside a selected week keep the selected foreground.** `WeekPicker` fills the
  entire selected row, including future or out-of-bounds days. Those day buttons can remain
  disabled without inheriting the row's contrast color: default dark or dimmed text on the filled
  row becomes hard to read. Give disabled days in that selected row
  `color: var(--mantine-primary-color-contrast)` and
  `opacity: var(--mantine-disabled-opacity)` rather than a hard-coded gray or opacity. Keep
  the rest of the calendar's disabled styling intact. When week numbers have a visible ring or
  border, check the narrowest picker width: all seven days plus the week-number column must fit
  without squeezing that ring into an oval. Use a smaller picker size if needed.
- **Per-cell callbacks are hot paths.** `getDayProps` and `excludeDate` run several times per
  day on every render (state, tab order, keyboard). Index your data once (`Map`/`Set`/object keyed
  by `YYYY-MM-DD`, or values computed once per render) and keep the callbacks to lookups and
  string comparisons.
- **The displayed date is not normalized.** `onDateChange` reports whatever date the view moved
  to (previous/next keep the day of the month, a month click gives its first day). Derive data
  keys with `dayjs(date).startOf('month')`, and with `numberOfColumns={n}` load `n` months.
  Without `hideOutsideDates`, the grid also shows days of neighbouring months.
- **Wider day cells take the header with them.** The header is sized for the default cells:
  36px previous/next controls and a maximum width of eight controls. Cells widened with
  `width` on `classNames.day` (room for a price or an icon) leave the header narrower than the
  grid. Use `size` (`xs`–`xl`) when a preset fits: it scales days, weekdays and header together,
  but also enlarges the day number. For a custom width, set `--dch-control-size` on
  `classNames.calendarHeader` to the same value as the day width, including any media query.
- **A toolbar outside the calendar looks like the calendar header.** Prefer the calendar's own
  header (`headerControlsOrder` reorders it) and put extra controls (Today, a legend) in a row
  above it. When your toolbar replaces the header (hidden with `classNames.calendarHeader`, the
  date driven by `useCalendar`), previous/next are
  `ActionIcon variant="default"` with the calendar's cell size (`size={36}` at `size="sm"`), the
  label uses the header's weight and size (`fw="var(--mantine-font-weight-medium)"`, `size="sm"`),
  and Today is `Button variant="default" size="xs"`. Default-size buttons next to a 36px grid look
  oversized.
- **`static` is display only.** It turns days into `div`s with no keyboard support and drops the
  grid role. Interactive calendars stay non-static, even if clicks only open details. A standalone
  `Month` (outside `Calendar`) has no arrow-key navigation either: an interactive grid is a
  `Calendar`, which supplies the keyboard model; standalone `Month` is for overviews.
- **Multi-column `Calendar` shows duplicate days.** Pickers hide outside days when
  `numberOfColumns > 1`; `Calendar` does not, so pass `hideOutsideDates` yourself.
- **Week math uses the package helpers.** `getStartOfWeek(date, firstDayOfWeek)` and
  `getEndOfWeek` follow `DatesProvider`; hard-coding Monday breaks Sunday-first locales.
  `getStartOfWeek` loops forever on an invalid date: validate (`dayjs(value).isValid()`) first.
- **dayjs plugins your own code uses are your imports.** Code calling `.quarter()`,
  `startOf('quarter')` or `.isoWeek()` extends dayjs with `quarterOfYear`/`isoWeek` itself (and
  `customParseFormat` for parsing), even though the package registers some of them internally.

## Coming from 9.x

- `MonthLevel`, `YearLevel`, `DecadeLevel`, their `*Group` versions, `LevelsGroup`,
  `MonthsList` and `YearsList` are no longer exported. Use `Calendar` with
  `minLevel`/`maxLevel`/`level`, or build the grid from `Month`, `PickerControl` and
  `CalendarHeader`.
- `consistentWeeks` defaults to `true`: every month renders 6 rows.
- `useCalendar` and the `controller` prop are new: they drive the displayed date and level from
  outside. Picker inputs have `useDatePickerInput`, `useWeekPickerInput`, `useMonthPickerInput`,
  `useQuarterPickerInput` and `useYearPickerInput`.
- Hand-built week pickers (a `Calendar` with week hover in `getDayProps`) can be replaced with
  `WeekPicker` (9.8+); hand-built calendar-year quarter pickers with `QuarterPicker`.

## References

- **[`references/patterns.md`](references/patterns.md)**: complete examples: stay picker with
  nightly prices and booked nights, rental range that cannot cross closed days, day + time slots,
  event dots with a day agenda, unavailable days with reasons, fixed-length period with hover
  preview, multi-month range input with presets and a maximum length, activity heatmap with
  streaks, fiscal quarter dropdown, custom quarter grid from primitives, toolbar and per-month
  data loading.
- **[`references/api.md`](references/api.md)**: exports, `Calendar`/`Month`/`Day`/
  `PickerControl`/`CalendarHeader` props, `useCalendar` controller, picker value types, Styles API
  names and data attributes.

## Looking things up

If the references do not cover what you need, do not guess:

- If the Mantine MCP server (`@mantine/mcp-server`) is connected, use `search_docs` and `get_item_doc`.
- Otherwise fetch `https://mantine.dev/llms.txt` and open the `Calendar`, `DatePicker` or the
  relevant picker page.
