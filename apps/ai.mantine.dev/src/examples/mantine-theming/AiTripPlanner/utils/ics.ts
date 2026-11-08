import { atTime } from '../data/dates';
import { flightOptions } from '../data/mock';
import type { DaySlot, ItineraryDay, ItineraryItem } from '../data/types';

const SLOT_HOURS: Record<DaySlot, [number, number]> = {
  morning: [9, 12],
  afternoon: [13, 17],
  evening: [19, 22],
};

const pad = (value: number) => String(value).padStart(2, '0');

/** Floating local time, the calendar shows it at the same clock time in Lisbon. */
function formatIcsDate(date: Date) {
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(
    date.getMinutes()
  )}00`;
}

function formatUtcStamp(date: Date) {
  return date
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');
}

function escapeText(value: string) {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/([,;])/g, '\\$1');
}

/** Lines longer than 75 octets are folded, as RFC 5545 asks. */
function fold(line: string) {
  const parts: string[] = [];
  let rest = line;
  while (rest.length > 74) {
    parts.push(rest.slice(0, 74));
    rest = ` ${rest.slice(74)}`;
  }
  parts.push(rest);
  return parts.join('\r\n');
}

function getTimes(day: ItineraryDay, item: ItineraryItem): [Date, Date] {
  if (item.source?.kind === 'flight') {
    const flight = flightOptions.find((option) => option.id === item.source?.id);
    if (flight) {
      return [flight.departAt, flight.arriveAt];
    }
  }
  if (item.source?.kind === 'hotel') {
    return [atTime(day.date, 15, 0), atTime(day.date, 16, 0)];
  }
  const [start, end] = SLOT_HOURS[item.slot];
  return [atTime(day.date, start, 0), atTime(day.date, end, 0)];
}

export function buildIcs(tripName: string, days: ItineraryDay[]) {
  const stamp = formatUtcStamp(new Date());
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Atlas//Trip planner//EN',
    'CALSCALE:GREGORIAN',
    `X-WR-CALNAME:${escapeText(tripName)}`,
  ];

  days.forEach((day, dayIndex) => {
    day.items.forEach((item) => {
      const [start, end] = getTimes(day, item);
      const description = [
        `Day ${dayIndex + 1}: ${day.title}`,
        item.detail,
        item.cost ? `Estimated cost: €${item.cost}` : null,
      ]
        .filter(Boolean)
        .join('\n');
      lines.push(
        'BEGIN:VEVENT',
        `UID:${item.id}@atlas.travel`,
        `DTSTAMP:${stamp}`,
        `DTSTART:${formatIcsDate(start)}`,
        `DTEND:${formatIcsDate(end)}`,
        `SUMMARY:${escapeText(item.title)}`,
        `DESCRIPTION:${escapeText(description)}`,
        'END:VEVENT'
      );
    });
  });

  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n');
}

export function downloadIcs(fileName: string, content: string) {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
