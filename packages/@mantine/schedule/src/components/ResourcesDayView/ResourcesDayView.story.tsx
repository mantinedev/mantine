import dayjs from 'dayjs';
import { useState } from 'react';
import { ScheduleEventData, ScheduleResourceData } from '../../types';
import { toDateString } from '../../utils';
import { ResourcesDayView } from './ResourcesDayView';

export default { title: 'schedule/ResourcesDayView' };

const today = dayjs().format('YYYY-MM-DD');

const resources: ScheduleResourceData[] = [
  { id: 'tokyo', label: 'Meeting room: Tokyo' },
  { id: 'paris', label: 'Meeting room: Paris' },
  { id: 'new-york', label: 'Meeting room: New York' },
];

const regularEvents: ScheduleEventData[] = [
  {
    id: 1,
    title: 'Team Standup',
    start: `${today} 09:00:00`,
    end: `${today} 09:30:00`,
    color: 'blue',
    resourceId: 'tokyo',
    payload: {},
  },
  {
    id: 2,
    title: 'Sprint Planning',
    start: `${today} 10:00:00`,
    end: `${today} 11:30:00`,
    color: 'green',
    resourceId: 'tokyo',
    payload: {},
  },
  {
    id: 3,
    title: 'Client Call',
    start: `${today} 09:30:00`,
    end: `${today} 10:30:00`,
    color: 'violet',
    resourceId: 'paris',
    payload: {},
  },
  {
    id: 4,
    title: 'Design Review',
    start: `${today} 13:00:00`,
    end: `${today} 14:00:00`,
    color: 'orange',
    resourceId: 'paris',
    payload: {},
  },
  {
    id: 5,
    title: '1:1 Meeting',
    start: `${today} 11:00:00`,
    end: `${today} 11:30:00`,
    color: 'cyan',
    resourceId: 'new-york',
    payload: {},
  },
  {
    id: 6,
    title: 'Workshop',
    start: `${today} 14:00:00`,
    end: `${today} 16:00:00`,
    color: 'pink',
    resourceId: 'new-york',
    payload: {},
  },
];

export function Usage() {
  const [date, setDate] = useState(toDateString(new Date()));
  return (
    <ResourcesDayView
      date={date}
      onDateChange={setDate}
      resources={resources}
      events={regularEvents}
      startTime="08:00:00"
      endTime="18:00:00"
    />
  );
}
