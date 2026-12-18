---
name: mantine-schedule
description: >
  Build calendar and scheduling interfaces with @mantine/schedule. Use this skill when: (1) adding
  a day, week, month, year or agenda calendar (Schedule, DayView, WeekView, MonthView, YearView,
  AgendaView, MobileMonthView), (2) building a booking page, team rota, room planner or any view
  with people, rooms or machines as rows (ResourcesSchedule, ResourcesDayView, ResourcesWeekView,
  ResourcesMonthView), (3) creating events by clicking or drag-selecting slots, (4) moving or
  resizing events with drag and drop and rejecting invalid placements, (5) recurring events
  (rrule, exceptions, single-occurrence edits), (6) business hours, blocked time or other
  background events, (7) custom event rendering, or (8) any task involving ScheduleEventData,
  onEventDrop, onSlotDragEnd or onTimeSlotClick.
---

# Build a schedule with Mantine 10

Install `@mantine/schedule`, `@mantine/dates` and `dayjs`. Import each Mantine package's `styles.css` in order: core, dates, schedule.

## Choose the view

- `Schedule` switches between day, week, month and year. For a fixed `DayView`, `WeekView`, `MonthView` or `YearView`, supply `date` and update it in `onDateChange`. Year shows dots, not clickable events.
- [Rooms, staff or equipment](references/patterns.md#resources-rooms-people-machines): `ResourcesSchedule` or `ResourcesDayView`, `ResourcesWeekView` and `ResourcesMonthView`. Use month for a day-by-day overview, day or week for timed bookings.
- `AgendaView` lists events between `rangeStart` and `rangeEnd`. `MobileMonthView` lists events under the selected day. Neither supports drag, resize or slot selection.
- To keep event details clickable in a read-only grid, omit editing props. `mode="static"` disables event clicks too.

## Write changes back

The app owns the events. Keep the array stable between changes. For one-off events:

```tsx
import { useState } from 'react';
import { Schedule, type ScheduleSingleEventData } from '@mantine/schedule';

export function TeamCalendar({ initialEvents }: { initialEvents: ScheduleSingleEventData[] }) {
  const [events, setEvents] = useState(initialEvents);

  const move = ({ eventId, newStart, newEnd }: {
    eventId: string | number;
    newStart: string;
    newEnd: string;
  }) => setEvents((current) => current.map((event) =>
    event.id === eventId ? { ...event, start: newStart, end: newEnd } : event
  ));

  return (
    <Schedule
      events={events}
      withEventsDragAndDrop
      withEventResize
      onEventDrop={move}
      onEventResize={move}
      dayViewProps={{ intervalMinutes: 30, scrollAreaProps: { mah: 640 } }}
      weekViewProps={{ intervalMinutes: 30, scrollAreaProps: { mah: 640 } }}
    />
  );
}
```

- [Control date and view](references/patterns.md#controlled-date-and-view) for URLs or [visible range queries](references/patterns.md#loading-events-for-the-visible-range). Put shared callbacks and editing flags on `Schedule`. Branch on `view` in `onDayClick` for month vs year.
- Validate unique IDs, dates and `end >= start`. Use local `YYYY-MM-DD HH:mm:ss` strings. Convert [time zones](references/patterns.md#current-time-indicator-and-timezones) at the API boundary. Parse callback dates with `dayjs`: navigation can include midnight, day clicks return a date only.
- Use exclusive midnight ends. Month drag ranges end at `23:59:59` on the last day: add one second before storing.
- For [recurring events](references/patterns.md#recurring-events), inspect `event.recurringInstance`. A generated occurrence ID won't match the series. Give a one-off edit its own ID, `recurringEventId` and original `recurrenceId`. Use `exdate` for cancellations.

## Check every booking path

1. [Create and edit](references/patterns.md#create-and-edit-events-with-a-modal-form) without dragging too. Wire `onTimeSlotClick` or `onDayClick` for a single slot and `withDragSlotSelect` plus `onSlotDragEnd` for multiple. [Resource callbacks](references/api.md#callback-payloads) receive an object; persist the target `resourceId` on moves.
2. Reject past and occupied slots on click, drag selection and form submit. Check the same room, adjacent slots and a different room at the same time. `preventEventOverlap` guards moves and resizes, not creation. Its predicate returns `true` to **forbid** overlap.
3. [Business hours and background events](references/patterns.md#business-hours-and-blocked-time) paint the grid without blocking it. Expand recurring closures before checking ranges. Use cheap, pure `canDropEvent`, `canResizeEventTo` and [canDropExternalEvent](references/patterns.md#dragging-items-in-from-outside) predicates. Return `false` to reject; explain via `onEventPlacementRejected`.
4. [Validate placements](references/patterns.md#drag-and-drop-and-resize-with-validation) again on the server. The grid only sees loaded events. On failure restore the previous placement and report the error.

## Inspect the result

- Keep [header navigation](references/patterns.md#custom-header) beside compact controls. Put wide filters and a consistent template palette alongside the entire calendar. Check previous, next, today and year navigation. Bound time grids and scroll to relevant data. Align resource labels at the start of full-width cells.
- [Render event content](references/patterns.md#custom-event-rendering) with `renderEventBody`. For `renderEvent`, spread root props onto a Mantine component to retain focus, drag and `mod`. Put the identifier first. Mark selections in the grid. Use `color` and `variant` for one category dimension, avoid orange and check small events in both schemes.
- [At 390px](references/patterns.md#mobile), stack panels and keep scrolling inside the grid. `layout="responsive"` switches day, week and month to `MobileMonthView` below 600px container width. Keep creation in the mobile header and editing on event click.

For exact props use the [API](references/api.md), Mantine MCP `search_docs` and `get_item_doc`, or [Schedule docs](https://mantine.dev/schedule/getting-started/).
