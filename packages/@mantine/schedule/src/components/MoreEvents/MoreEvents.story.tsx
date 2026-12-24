import { ScheduleEventData } from '../../types';
import { MoreEvents } from './MoreEvents';

export default { title: 'schedule/MoreEvents' };

const sampleEvents: ScheduleEventData[] = [
  {
    id: 1,
    title: 'Project Kickoff',
    start: new Date(2025, 11, 13, 9, 0),
    end: new Date(2025, 11, 13, 10, 0),
    color: 'blue',
    payload: {},
  },
  {
    id: 2,
    title: 'Team Standup',
    start: new Date(2025, 11, 13, 10, 30),
    end: new Date(2025, 11, 13, 11, 0),
    color: 'green',
    payload: {},
  },
  {
    id: 3,
    title: 'Client Meeting',
    start: new Date(2025, 11, 13, 14, 0),
    end: new Date(2025, 11, 13, 15, 30),
    color: 'red',
    payload: {},
  },
  {
    id: 4,
    title: 'Code Review',
    start: new Date(2025, 11, 13, 16, 0),
    end: new Date(2025, 11, 13, 17, 0),
    color: 'violet',
    payload: {},
  },
];

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <MoreEvents events={sampleEvents} moreEventsCount={4} />
    </div>
  );
}
