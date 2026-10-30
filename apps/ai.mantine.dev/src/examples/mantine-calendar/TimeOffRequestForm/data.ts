import dayjs from 'dayjs';
import { countWorkingDays } from './calendar';
import type {
  AbsenceType,
  LeaveType,
  RequestStatus,
  TeammateAbsence,
  TimeOffRequest,
} from './types';

export const VACATION_BALANCE = 14;

export const LEAVE_TYPE_LABELS: Record<LeaveType, string> = {
  vacation: 'Vacation',
  unpaid: 'Unpaid leave',
  sick: 'Sick leave',
};

export const ABSENCE_TYPE_LABELS: Record<AbsenceType, string> = {
  vacation: 'vacation',
  sick: 'sick leave',
  conference: 'conference',
};

const TEAMMATE_ABSENCES: { name: string; type: AbsenceType; offset: number; days: number }[] = [
  { name: 'Chen Wei', type: 'sick', offset: 1, days: 2 },
  { name: 'Amara Okafor', type: 'vacation', offset: 3, days: 5 },
  { name: 'Ben Hartley', type: 'conference', offset: 5, days: 2 },
  { name: 'Diego Ramos', type: 'vacation', offset: 10, days: 7 },
  { name: 'Elena Petrova', type: 'conference', offset: 12, days: 3 },
  { name: 'Farah Haddad', type: 'vacation', offset: 18, days: 5 },
  { name: 'Amara Okafor', type: 'conference', offset: 24, days: 2 },
  { name: 'Ben Hartley', type: 'vacation', offset: 28, days: 10 },
  { name: 'Chen Wei', type: 'vacation', offset: 35, days: 4 },
  { name: 'Diego Ramos', type: 'sick', offset: 40, days: 2 },
  { name: 'Elena Petrova', type: 'vacation', offset: 46, days: 14 },
  { name: 'Farah Haddad', type: 'conference', offset: 52, days: 3 },
  { name: 'Amara Okafor', type: 'vacation', offset: 60, days: 8 },
  { name: 'Chen Wei', type: 'conference', offset: 70, days: 2 },
  { name: 'Diego Ramos', type: 'vacation', offset: 78, days: 6 },
];

export function getTeammateAbsences(today: string): TeammateAbsence[] {
  return TEAMMATE_ABSENCES.map(({ name, type, offset, days }) => {
    const start = dayjs(today).add(offset, 'day');
    return {
      name,
      type,
      start: start.format('YYYY-MM-DD'),
      end: start.add(days - 1, 'day').format('YYYY-MM-DD'),
    };
  });
}

// Offsets count from the Monday of the current week, so the requests start and end on working days
const EXISTING_REQUESTS: { type: LeaveType; status: RequestStatus; from: number; to: number }[] = [
  { type: 'vacation', status: 'approved', from: 21, to: 25 },
  { type: 'vacation', status: 'pending', from: 42, to: 43 },
  { type: 'vacation', status: 'rejected', from: 17, to: 18 },
];

export function getExistingRequests(today: string): TimeOffRequest[] {
  const monday = dayjs(today).subtract((dayjs(today).day() + 6) % 7, 'day');
  return EXISTING_REQUESTS.map(({ type, status, from, to }, index) => {
    const start = monday.add(from, 'day').format('YYYY-MM-DD');
    const end = monday.add(to, 'day').format('YYYY-MM-DD');
    return {
      id: `request-${index + 1}`,
      type,
      start,
      end,
      halfDayStart: false,
      halfDayEnd: false,
      returnToWork: null,
      workingDays: countWorkingDays({ start, end }),
      status,
    };
  });
}
