import { VENUE } from '../data/content';
import { CONFERENCE, DATE_LABEL } from '../data/event';

function toIcsDate(date: Date) {
  return date
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');
}

function escape(text: string) {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

export function createConferenceIcs(orderNumber: string) {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Northbound//Tickets//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${orderNumber}@northbound.example`,
    `DTSTAMP:${toIcsDate(new Date())}`,
    `DTSTART:${toIcsDate(CONFERENCE.doorsOpen)}`,
    `DTEND:${toIcsDate(CONFERENCE.end)}`,
    `SUMMARY:${escape(`${CONFERENCE.name} ${CONFERENCE.year}`)}`,
    `LOCATION:${escape(VENUE.address.join(', '))}`,
    `DESCRIPTION:${escape(
      `${DATE_LABEL}. Doors open at 08:30, opening keynote at 09:15, after-party at 19:00.\nOrder ${orderNumber}.`
    )}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.join('\r\n');
}

export function downloadIcs(orderNumber: string) {
  const blob = new Blob([createConferenceIcs(orderNumber)], {
    type: 'text/calendar;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `northbound-${CONFERENCE.year}.ics`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
