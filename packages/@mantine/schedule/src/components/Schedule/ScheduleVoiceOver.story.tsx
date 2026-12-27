import { useState } from 'react';
import { DirectionProvider } from '@mantine/core';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import type { ScheduleEventData, ScheduleViewLevel } from '../../types';
import { Schedule, ScheduleProps } from './Schedule';

export default { title: 'VoiceOver/Schedule' };

const monday = '2024-01-01';
const hours = {
  startTime: '09:00:00',
  endTime: '12:00:00',
  intervalMinutes: 60,
  withCurrentTimeIndicator: false,
  getCurrentTime: () => '2024-01-02 10:15:00',
};
const years = { startYear: 2023, endYear: 2025 };
const openHouse: ScheduleEventData = {
  id: 'open',
  title: 'Open house',
  start: `${monday} 00:00:00`,
  end: `${monday} 23:59:59`,
  color: 'blue',
};
const review: ScheduleEventData = {
  id: 'review',
  title: 'Review',
  start: `${monday} 09:00:00`,
  end: `${monday} 10:00:00`,
  color: 'grape',
};
const maintenance: ScheduleEventData = {
  id: 'maintenance',
  title: 'Maintenance',
  start: `${monday} 10:00:00`,
  end: `${monday} 11:00:00`,
  color: 'gray',
  display: 'background',
};
const demo: ScheduleEventData = {
  id: 'demo',
  title: 'Demo',
  start: `${monday} 11:00:00`,
  end: `${monday} 12:00:00`,
  color: 'teal',
};
const briefing: ScheduleEventData = {
  ...review,
  id: 'briefing',
  title: 'Briefing',
  recurrence: { rrule: 'FREQ=DAILY;COUNT=3', exdate: ['2024-01-02 09:00:00'] },
};

interface ScenarioProps extends ScheduleProps {
  initialView?: ScheduleViewLevel;
  initialDate?: string;
  direction?: 'ltr' | 'rtl';
  header?: boolean;
}

function Scenario({
  initialView = 'day',
  initialDate = monday,
  direction = 'ltr',
  header = false,
  dayViewProps,
  weekViewProps,
  monthViewProps,
  yearViewProps,
  mobileMonthViewProps,
  ...props
}: ScenarioProps) {
  const [date, setDate] = useState(initialDate);
  const [view, setView] = useState(initialView);
  const [result, setResult] = useState('No action');

  return (
    <>
      <VoiceOverStart />
      <DirectionProvider initialDirection={direction} detectDirection={false}>
        <Schedule
          role="region"
          aria-label="Team schedule"
          dir={direction}
          locale="en"
          date={date}
          view={view}
          data-current-date={date}
          data-view={view}
          onDateChange={setDate}
          onViewChange={setView}
          onDayClick={(day) => setResult(`Day ${day}`)}
          onAllDaySlotClick={(day) => setResult(`All day ${day}`)}
          onTimeSlotClick={({ slotStart, slotEnd }) => setResult(`Slot ${slotStart} to ${slotEnd}`)}
          onEventClick={(event) =>
            setResult(`Event ${event.title}${event.recurrenceId ? ` ${event.recurrenceId}` : ''}`)
          }
          onSlotDragEnd={(start, end) => setResult(`Range ${start} to ${end}`)}
          onEventDragStart={(event) => setResult(`Dragging ${event.title}`)}
          onEventDrop={({ eventId, newStart }) => setResult(`Moved ${eventId} to ${newStart}`)}
          onEventResize={({ eventId, newEnd }) => setResult(`Resized ${eventId} to ${newEnd}`)}
          onEventPlacementRejected={() => setResult('Placement rejected')}
          dayViewProps={{ ...hours, withHeader: header, ...dayViewProps }}
          weekViewProps={{
            ...hours,
            withHeader: header,
            firstDayOfWeek: 1,
            withWeekendDays: false,
            ...weekViewProps,
          }}
          monthViewProps={{
            withHeader: header,
            firstDayOfWeek: 1,
            withOutsideDays: false,
            highlightToday: false,
            monthYearSelectProps: years,
            ...monthViewProps,
          }}
          yearViewProps={{
            withHeader: header,
            firstDayOfWeek: 1,
            withOutsideDays: false,
            highlightToday: false,
            monthYearSelectProps: years,
            ...yearViewProps,
          }}
          mobileMonthViewProps={{
            firstDayOfWeek: 1,
            highlightToday: false,
            defaultSelectedDate: initialDate,
            ...mobileMonthViewProps,
          }}
          {...props}
        />
      </DirectionProvider>
      <output aria-label="Schedule callback">{result}</output>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Navigation() {
  return <Scenario header events={[review]} />;
}

export function Day() {
  return (
    <Scenario
      events={[openHouse, maintenance, review, demo]}
      withInteractiveBackgroundEvents
      withEventsDragAndDrop
      withEventResize
      withDragSlotSelect
      preventEventOverlap
      canDragEvent={(event) => event.id !== 'demo'}
      canResizeEvent={(event) => event.id !== 'demo'}
    />
  );
}

export function BlockedSlot() {
  return (
    <Scenario
      dayViewProps={{
        withAllDaySlot: false,
        getTimeSlotProps: ({ start }) => ({ disabled: start === `${monday} 10:00:00` }),
      }}
    />
  );
}

export function BlockedEntry() {
  return (
    <Scenario
      dayViewProps={{
        withAllDaySlot: false,
        getTimeSlotProps: ({ start }) => ({ disabled: start === `${monday} 09:00:00` }),
      }}
    />
  );
}

export function StaticDay() {
  return (
    <Scenario
      mode="static"
      events={[openHouse, maintenance, review]}
      withInteractiveBackgroundEvents
      withEventsDragAndDrop
      withEventResize
      withDragSlotSelect
    />
  );
}

export function NoHandlers() {
  return (
    <Scenario
      events={[review]}
      dayViewProps={{ withAllDaySlot: false }}
      onEventClick={undefined}
      onTimeSlotClick={undefined}
    />
  );
}

export function Week() {
  return (
    <Scenario
      initialView="week"
      events={[openHouse, review]}
      withDragSlotSelect
      weekViewProps={{
        getTimeSlotProps: ({ start }) => ({ disabled: start === '2024-01-02 10:00:00' }),
      }}
    />
  );
}

export function WeekRtl() {
  return <Scenario initialView="week" direction="rtl" />;
}

export function Month() {
  return (
    <Scenario
      initialView="month"
      withDragSlotSelect
      monthViewProps={{
        withWeekendDays: false,
        getDayProps: (day) => ({ disabled: day === '2024-01-02' }),
      }}
    />
  );
}

export function MonthRtl() {
  return (
    <Scenario
      initialView="month"
      initialDate="2024-02-01"
      direction="rtl"
      monthViewProps={{ withOutsideDays: true }}
    />
  );
}

export function BlockedMonth() {
  return (
    <Scenario
      initialView="month"
      monthViewProps={{ getDayProps: (day) => ({ disabled: day === monday }) }}
    />
  );
}

export function WeekNumbers() {
  return <Scenario initialView="month" monthViewProps={{ withWeekNumbers: true }} />;
}

export function Overflow() {
  return (
    <Scenario
      initialView="month"
      events={[openHouse, review, demo]}
      monthViewProps={{ maxEventsPerDay: 1 }}
    />
  );
}

export function StaticOverflow() {
  return (
    <Scenario
      mode="static"
      initialView="month"
      events={[openHouse, review, demo]}
      monthViewProps={{ maxEventsPerDay: 1 }}
    />
  );
}

export function MonthPicker() {
  return <Scenario header initialView="month" events={[review]} />;
}

export function YearPicker() {
  return <Scenario header initialView="year" />;
}

export function Year() {
  return (
    <Scenario
      initialView="year"
      events={[review]}
      yearViewProps={{ getDayProps: (day) => ({ disabled: day === '2024-01-02' }) }}
    />
  );
}

export function DayAgenda() {
  return <Scenario header withAgenda events={[openHouse, review, maintenance]} />;
}

export function WeekAgenda() {
  return (
    <Scenario initialView="week" header withAgenda events={[openHouse, briefing, maintenance]} />
  );
}

export function MonthAgenda() {
  return (
    <Scenario
      initialView="month"
      header
      withAgenda
      events={[
        review,
        {
          id: 'close',
          title: 'Closing',
          color: 'blue',
          start: '2024-01-31 10:00:00',
          end: '2024-01-31 11:30:00',
        },
      ]}
    />
  );
}

export function Mobile() {
  return (
    <Scenario
      initialView="week"
      initialDate="2024-01-31"
      layout="responsive"
      w={420}
      header
      withAgenda
      monthViewProps={{ withWeekendDays: false }}
      mobileMonthViewProps={{
        withOutsideDays: true,
        getDayProps: (day) => ({ disabled: day === '2024-02-02' }),
      }}
      events={[
        {
          id: 'planning',
          title: 'Planning',
          color: 'blue',
          start: '2024-02-01 09:00:00',
          end: '2024-02-01 10:30:00',
        },
        {
          id: 'closed',
          title: 'Closed',
          color: 'gray',
          start: '2024-02-01 10:30:00',
          end: '2024-02-01 11:00:00',
          display: 'background',
        },
      ]}
    />
  );
}

export function Compact() {
  return <Scenario header withAgenda w={420} events={[review]} />;
}

export function DayConsecutiveDisabled() {
  return (
    <Scenario
      dayViewProps={{
        withAllDaySlot: false,
        getTimeSlotProps: ({ start }) => ({
          disabled: start === `${monday} 09:00:00` || start === `${monday} 10:00:00`,
        }),
      }}
    />
  );
}

export function DayAllDisabled() {
  return (
    <Scenario
      dayViewProps={{
        withAllDaySlot: false,
        getTimeSlotProps: () => ({ disabled: true }),
      }}
    />
  );
}

export function WeekFirstDisabled() {
  return (
    <Scenario
      initialView="week"
      weekViewProps={{
        withAllDaySlots: false,
        getTimeSlotProps: ({ start }) => ({
          'data-boundary-slot': start,
          disabled: start === `${monday} 09:00:00`,
        }),
      }}
    />
  );
}

export function YearFirstDisabled() {
  return (
    <Scenario
      initialView="year"
      yearViewProps={{
        getDayProps: (day) => ({ 'data-boundary-day': day, disabled: day === monday }),
      }}
    />
  );
}
