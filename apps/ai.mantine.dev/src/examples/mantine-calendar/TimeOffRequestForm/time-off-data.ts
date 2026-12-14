import dayjs from 'dayjs';

export type LeaveType = 'vacation' | 'unpaid' | 'sick';
export type HalfDay = 'none' | 'first' | 'last';
export type RequestStatus = 'approved' | 'pending' | 'rejected';

export interface Absence {
  name: string;
  type: 'vacation' | 'sick leave' | 'conference';
  first: string;
  last: string;
}

export interface LeaveRequest {
  id: string;
  type: LeaveType;
  first: string;
  last: string;
  halfDay: HalfDay;
  returnDate: string | null;
  workingDays: number;
  status: RequestStatus;
}

export interface TimeOffData {
  today: string;
  balance: number;
  holidays: Record<string, string>;
  absences: Absence[];
  requests: LeaveRequest[];
}

export const dateKey = (date: dayjs.Dayjs) => date.format('YYYY-MM-DD');

const names = [
  'Amira Patel',
  'Jonas Meyer',
  'Elena Rossi',
  'Noah Kim',
  'Sofia Diaz',
  'Liam Brooks',
];
const offsets = [2, 6, 10, 15, 20, 25, 30, 35, 40, 46, 52, 58, 65, 72, 80];

export function createTimeOffData(today = dayjs()): TimeOffData {
  const start = today.startOf('day');
  const year = start.year();
  const holidays: Record<string, string> = {};

  for (const y of [year, year + 1]) {
    holidays[`${y}-01-01`] = "New Year's Day";
    holidays[`${y}-07-04`] = 'Independence Day';
    holidays[`${y}-11-11`] = 'Veterans Day';
    holidays[`${y}-12-25`] = 'Christmas Day';
    const thanksgiving = dayjs(`${y}-11-01`);
    holidays[dateKey(thanksgiving.add(((4 - thanksgiving.day() + 7) % 7) + 21, 'day'))] =
      'Thanksgiving';
  }

  const absences = offsets.map((offset, index) => ({
    name: names[index % names.length],
    type: (['vacation', 'sick leave', 'conference'] as const)[index % 3],
    first: dateKey(start.add(offset, 'day')),
    last: dateKey(start.add(offset + 1 + (index % 3), 'day')),
  }));

  const request = (
    id: string,
    type: LeaveType,
    offset: number,
    length: number,
    status: RequestStatus
  ) => {
    const first = dateKey(start.add(offset, 'day'));
    const last = dateKey(start.add(offset + length - 1, 'day'));
    return {
      id,
      type,
      first,
      last,
      halfDay: 'none' as const,
      returnDate: null,
      workingDays: countWorkingDays(first, last, holidays),
      status,
    };
  };

  return {
    today: dateKey(start),
    balance: 14,
    holidays,
    absences,
    requests: [
      request('REQ-101', 'vacation', 8, 3, 'approved'),
      request('REQ-102', 'vacation', 18, 3, 'pending'),
      request('REQ-103', 'unpaid', 30, 2, 'rejected'),
    ],
  };
}

export function eachDay(first: string, last: string): string[] {
  const days: string[] = [];
  for (let date = dayjs(first); !date.isAfter(last, 'day'); date = date.add(1, 'day')) {
    days.push(dateKey(date));
  }
  return days;
}

export function isWorkingDay(date: string, holidays: Record<string, string>) {
  const weekday = dayjs(date).day();
  return weekday !== 0 && weekday !== 6 && !holidays[date];
}

export function countWorkingDays(
  first: string,
  last: string,
  holidays: Record<string, string>,
  halfDay: HalfDay = 'none'
) {
  if (last < first) {
    return 0;
  }
  const days = eachDay(first, last).filter((date) => isWorkingDay(date, holidays));
  const halfDate = halfDay === 'first' ? first : halfDay === 'last' ? last : null;
  return days.length - (halfDate && days.includes(halfDate) ? 0.5 : 0);
}

export function isBlackout(date: string) {
  const day = dayjs(date);
  return [2, 5, 8, 11].includes(day.month()) && day.date() >= day.endOf('month').date() - 6;
}

export function periodError(
  type: LeaveType | null,
  first: string,
  last: string,
  requests: LeaveRequest[],
  data: TimeOffData,
  halfDay: HalfDay = 'none'
): string | null {
  if (!type) {
    return 'Choose a type of leave first';
  }
  if (first > last) {
    return 'End date must be on or after the start date';
  }
  if (type === 'vacation' && first < data.today) {
    return 'Start date cannot be in the past';
  }
  const overlap = requests.find(
    (request) => request.status !== 'rejected' && first <= request.last && last >= request.first
  );
  if (overlap) {
    return `This period overlaps your ${overlap.status} request (${overlap.first} – ${overlap.last})`;
  }
  if (type === 'vacation' && eachDay(first, last).some(isBlackout)) {
    return 'Vacation cannot include quarter close (the last week of each quarter)';
  }
  if (type === 'vacation' && countWorkingDays(first, last, data.holidays, halfDay) > data.balance) {
    return `This period exceeds your ${data.balance}-day vacation balance`;
  }
  if (!eachDay(first, last).some((date) => isWorkingDay(date, data.holidays))) {
    return 'Choose a period with at least one working day';
  }
  return null;
}
