import dayjs from 'dayjs';
import { eachDay, isQuarterClose, isWeekend, PUBLIC_HOLIDAYS } from '../calendar';
import { ABSENCE_TYPE_LABELS, LEAVE_TYPE_LABELS } from '../data';
import type { TeammateAbsence, TimeOffRequest } from '../types';

export interface DayIndex {
  absences: Map<string, TeammateAbsence[]>;
  requests: Map<string, TimeOffRequest>;
}

function addToIndex<T>(map: Map<string, T[]>, date: string, item: T) {
  map.set(date, [...(map.get(date) ?? []), item]);
}

export function createDayIndex(absences: TeammateAbsence[], requests: TimeOffRequest[]): DayIndex {
  const absencesByDay = new Map<string, TeammateAbsence[]>();
  for (const absence of absences) {
    for (const day of eachDay(absence.start, absence.end)) {
      addToIndex(absencesByDay, day, absence);
    }
  }

  // A rejected request is shown only where no active request covers the same day
  const requestsByDay = new Map<string, TimeOffRequest>();
  const ordered = [...requests].sort(
    (a, b) => Number(a.status !== 'rejected') - Number(b.status !== 'rejected')
  );
  for (const request of ordered) {
    for (const day of eachDay(request.start, request.end)) {
      requestsByDay.set(day, request);
    }
  }

  return { absences: absencesByDay, requests: requestsByDay };
}

export function describeDay(date: string, index: DayIndex) {
  const details: string[] = [];
  const holiday = PUBLIC_HOLIDAYS[date];
  if (holiday) {
    details.push(`Public holiday: ${holiday}`);
  } else if (isWeekend(date)) {
    details.push('Weekend');
  }
  if (isQuarterClose(date)) {
    details.push('Quarter close, no vacation');
  }
  const request = index.requests.get(date);
  if (request) {
    details.push(
      `Your ${LEAVE_TYPE_LABELS[request.type].toLowerCase()} request, ${request.status}`
    );
  }
  const absences = index.absences.get(date);
  if (absences) {
    const names = absences.map(
      (absence) => `${absence.name} (${ABSENCE_TYPE_LABELS[absence.type]})`
    );
    details.push(`Away: ${names.join(', ')}`);
  }

  const label = dayjs(date).format('D MMMM YYYY');
  return details.length > 0 ? `${label}: ${details.join('. ')}` : label;
}
