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

# Build a calendar with Mantine 10

Use `@mantine/dates` and `dayjs`. Import `@mantine/dates/styles.css` after `@mantine/core/styles.css`. Choose by **what a click selects**, not what a day looks like.

## Choose the selection model

- Single, multiple or range: `DatePicker` inline, `DatePickerInput` for a field. Decorate with `renderDay` for content and `getDayProps` for state or handlers. See [event dots](references/patterns.md#event-dots-with-a-day-agenda) and [range presets and limits](references/patterns.md#range-input-with-presets-and-a-maximum-length).
- Typed date: `MaskedDateInput`. Date and time: `DateTimePicker` or `InlineDateTimePicker`. For [availability by day](references/patterns.md#day-and-time-slots), pair `DatePicker` with `TimeGrid`. `MiniCalendar` is a single-date strip without `renderDay`.
- Whole period: `WeekPicker`, `MonthPicker`, `QuarterPicker`, `YearPicker` or their `*Input` versions. For a fiscal year, [group a Select by year](references/patterns.md#fiscal-quarter-dropdown) instead of relabeling calendar quarters. Only build a [custom period grid](references/patterns.md#fiscal-quarter-picker-from-primitives) when navigation requires it.
- Custom selection: `Calendar` supplies navigation, levels and focus. It has no `value`, `type` or `onChange`. Own clicks and derive state from the selection. Submit via `HiddenDatesInput` if needed.
- Display only: `Calendar static` or [static Month grids](references/patterns.md#activity-heatmap-with-streaks). Static days are divs. Standalone `Month` lacks calendar arrow navigation. Use an interactive `Calendar` even when clicking only opens details.

```tsx
import { useState } from 'react';
import { Calendar } from '@mantine/dates';

export function UpToThreeDates() {
  const [days, setDays] = useState<string[]>([]);

  return (
    <Calendar
      getDayProps={(date) => ({
        selected: days.includes(date),
        onClick: () => setDays((current) =>
          current.includes(date)
            ? current.filter((day) => day !== date)
            : current.length < 3 ? [...current, date] : current
        ),
      })}
    />
  );
}
```

## Keep dates and view separate

- Callbacks receive `YYYY-MM-DD` strings, or `YYYY-MM-DD HH:mm:ss` with time. Compare like formats directly. Do arithmetic with `dayjs`, not `new Date('YYYY-MM-DD')` (UTC). Load required plugins and locale explicitly.
- Convert timestamps to the intended local or venue day **before** indexing data by date. Use a `Map` or `Set` so repeated cell callbacks do only lookups.
- Period values use their first day. Validate dates before calling `getStartOfWeek` or `getEndOfWeek` and pass the configured `firstDayOfWeek` (default Monday). See [DatesProvider](references/api.md#datesprovider).
- `date`/`onDateChange` control the view, not the selection. Normalize the displayed date with `startOf('month')`. Load every visible month and outside day. Set `hideOutsideDates` on multi-column `Calendar` to avoid duplicates. See [toolbar and loading](references/patterns.md#toolbar-and-per-month-data-loading).

## Check the boundaries

- Disable via `excludeDate`, `minDate` and `maxDate`. Omit untouched keys from `getDayProps`: even `disabled: undefined` overrides bounds. Likewise for picker `selected` and `inRange`. Custom click handlers run before built-in selection; they do not replace it.
- For [unavailable days with reasons](references/patterns.md#unavailable-days-with-reasons), use `Calendar`, keep the day focusable with `aria-disabled`, reject activation and show the reason on focus, hover and click. Include every price, count and status in `getDayAriaLabel`: the label overrides rendered content.
- A picker range can cross excluded dates. Check [inclusive rentals](references/patterns.md#rental-range-that-cannot-cross-closed-days) separately from [stays](references/patterns.md#stay-picker-with-nightly-prices): can a guest leave on the first booked night without staying that night?
- Try backward picks, a new start while the end is pending, presets and resets. Never trap a pending selection. Replace an invalid result with a new range or `[null, null]`. Show errors beside the control immediately and suppress rejected totals.
- For [previews](references/patterns.md#fixed-length-period-with-hover-preview), match hover and keyboard focus, clear on leave and fill every day between endpoints with `inRange` and `withCellSpacing={false}`. Keep the fill continuous through invalid checkout markers.
- Show limits and a matching legend before selection. Distinguish booked, past, today, focus and selection in both schemes. Separate data marks from availability. Use `currentColor` for small dots, `weekendDays={[]}` for custom color coding. Widen the header with the cells via `--dch-control-size`.
- On narrow screens put the first action first. In `WeekPicker`, fit seven days plus the week number. Check disabled days on the selected row against `--mantine-primary-color-contrast` and `--mantine-disabled-opacity`.

See the [API](references/api.md) for control callbacks, value types, controllers and selectors. For missing details use Mantine MCP `search_docs` and `get_item_doc`, or [the docs index](https://mantine.dev/llms.txt).
