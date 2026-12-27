import { useState } from 'react';
import { DirectionProvider } from '@mantine/core';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import type { ScheduleEventData } from '../../types';
import {
  ResourcesSchedule,
  ResourcesScheduleProps,
  ResourcesScheduleViewLevel,
} from './ResourcesSchedule';

export default { title: 'VoiceOver/ResourcesSchedule' };

const rooms = [
  { id: 'oak', label: 'Oak room' },
  { id: 'ash', label: 'Ash room' },
];
const groups = [{ label: 'West wing', resourceIds: ['ash', 'oak'] }];
const hours = {
  startTime: '09:00:00',
  endTime: '11:00:00',
  intervalMinutes: 60,
  withCurrentTimeIndicator: false,
  getCurrentTime: () => '2024-01-02 10:15:00',
};
const interview: ScheduleEventData = {
  id: 'first',
  title: 'Interview',
  start: '2024-01-01 09:00:00',
  end: '2024-01-01 10:00:00',
  color: 'blue',
  resourceId: 'oak',
};
const second: ScheduleEventData = {
  ...interview,
  id: 'second',
  resourceId: 'ash',
  start: '2024-01-01 10:00:00',
  end: '2024-01-01 11:00:00',
};
const reserved: ScheduleEventData = {
  id: 'reserved',
  title: 'Reserved',
  start: '2024-01-01 10:00:00',
  end: '2024-01-01 11:00:00',
  color: 'gray',
  display: 'background',
  resourceId: 'oak',
};
const training: ScheduleEventData = {
  id: 'training',
  title: 'Training',
  start: '2024-01-01 00:00:00',
  end: '2024-01-02 23:59:59',
  color: 'green',
  resourceId: 'ash',
};

interface ScenarioProps extends Partial<ResourcesScheduleProps> {
  initialView?: ResourcesScheduleViewLevel;
  direction?: 'ltr' | 'rtl';
  header?: boolean;
  booking?: string;
}

function Scenario({
  initialView = 'day',
  direction = 'ltr',
  header = false,
  booking,
  dayViewProps,
  weekViewProps,
  monthViewProps,
  resources = rooms,
  ...props
}: ScenarioProps) {
  const [date, setDate] = useState('2024-01-01');
  const [view, setView] = useState(initialView);
  const [result, setResult] = useState('No action');

  return (
    <>
      <VoiceOverStart />
      <DirectionProvider initialDirection={direction} detectDirection={false}>
        <ResourcesSchedule
          role="region"
          aria-label="Room schedule"
          dir={direction}
          locale="en"
          resources={resources}
          date={date}
          view={view}
          data-current-date={date}
          data-view={view}
          onDateChange={setDate}
          onViewChange={setView}
          onTimeSlotClick={({ slotStart, slotEnd, resourceId }) =>
            setResult(`Slot ${resourceId} ${slotStart} to ${slotEnd}`)
          }
          onDayClick={({ date: day, resourceId }) => setResult(`Day ${resourceId} ${day}`)}
          onEventClick={(event) => setResult(`Event ${event.resourceId} ${event.title}`)}
          onSlotDragEnd={({ rangeStart, rangeEnd, resourceId }) =>
            setResult(`Range ${resourceId} ${rangeStart} to ${rangeEnd}`)
          }
          onEventDragStart={(event) => setResult(`Dragging ${event.title}`)}
          onEventDrop={({ eventId, newStart, resourceId }) =>
            setResult(`Moved ${eventId} to ${resourceId} ${newStart}`)
          }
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
            withWeekendDays: false,
            highlightToday: false,
            monthYearSelectProps: { startYear: 2023, endYear: 2025 },
            ...monthViewProps,
          }}
          {...props}
        />
      </DirectionProvider>
      <output aria-label="Resource callback">
        {result === 'No action' && booking ? booking : result}
      </output>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Navigation() {
  return <Scenario direction="rtl" header events={[interview]} />;
}

export function Day() {
  return (
    <Scenario
      events={[interview, second, reserved]}
      withInteractiveBackgroundEvents
      withEventsDragAndDrop
      withEventResize
      withDragSlotSelect
      preventEventOverlap
      canDragEvent={(event) => event.resourceId === 'oak'}
      canResizeEvent={(event) => event.resourceId === 'oak'}
    />
  );
}

export function RichLabels() {
  return (
    <Scenario
      resources={[
        { id: 'oak', label: <strong>Oak room</strong> },
        { id: 'ash', label: <strong>Ash room</strong> },
      ]}
    />
  );
}

export function Week() {
  return (
    <Scenario
      initialView="week"
      events={[training, interview]}
      weekViewProps={{ groups }}
      withDragSlotSelect
    />
  );
}

export function WeekRtl() {
  return <Scenario initialView="week" direction="rtl" />;
}

export function DayCells() {
  return (
    <Scenario
      initialView="week"
      weekViewProps={{ layout: 'days', groups }}
      events={[training, interview]}
      withEventsDragAndDrop
      withEventResize
      withDragSlotSelect
    />
  );
}

export function Availability() {
  const [booking, setBooking] = useState('');
  return (
    <Scenario
      initialView="week"
      onDayClick={undefined}
      booking={booking}
      events={[interview]}
      weekViewProps={{
        layout: 'days',
        getDayProps: (day, room) =>
          day === '2024-01-02' && room.id === 'oak'
            ? { onClick: () => setBooking(`Booked ${room.label} on ${day}`) }
            : {},
        renderDay: (day, room) => {
          if (room.id !== 'oak') {
            return null;
          }
          if (day === '2024-01-01') {
            return 'Full';
          }
          if (day === '2024-01-02') {
            return booking ? 'Booked' : 'Available';
          }
          return null;
        },
      }}
    />
  );
}

export function Month() {
  return (
    <Scenario
      initialView="month"
      direction="rtl"
      resources={[rooms[0], { id: 'ash', label: <strong>Ash room</strong> }]}
      monthViewProps={{
        groups,
        renderDay: (day, room) =>
          day === '2024-01-01' && room.id === 'ash' ? 'Two openings' : null,
      }}
    />
  );
}

export function MonthEvents() {
  return (
    <Scenario
      initialView="month"
      events={[interview, training]}
      onDayClick={undefined}
      withEventsDragAndDrop
      withEventResize
    />
  );
}

export function Overflow() {
  return (
    <Scenario
      initialView="week"
      weekViewProps={{ layout: 'days', maxEventsPerTimeSlot: 1 }}
      events={[interview, { ...second, resourceId: 'oak', title: 'Handover' }]}
    />
  );
}

export function StaticMonth() {
  return (
    <Scenario
      initialView="month"
      mode="static"
      events={[interview]}
      withEventsDragAndDrop
      withEventResize
      withDragSlotSelect
    />
  );
}

export function EmptyRooms() {
  return <Scenario initialView="week" weekViewProps={{ layout: 'days' }} resources={[]} />;
}

export function WeekRichLabels() {
  return (
    <Scenario
      initialView="week"
      weekViewProps={{ layout: 'time' }}
      withDragSlotSelect
      resources={[
        { id: 'oak', label: <strong>Oak room</strong> },
        { id: 'ash', label: <strong>Ash room</strong> },
      ]}
    />
  );
}
