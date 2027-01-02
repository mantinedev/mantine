const TIME_ZONE = 'Europe/Oslo';

function getConferenceDay() {
  const day = new Date();
  day.setHours(12, 0, 0, 0);
  day.setMonth(day.getMonth() + 7);
  day.setDate(day.getDate() + ((6 - day.getDay() + 7) % 7));
  return { year: day.getFullYear(), month: day.getMonth(), date: day.getDate() };
}

const DAY = getConferenceDay();

function getOsloOffsetMinutes(utc: Date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(utc);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'));
  return (asUtc - utc.getTime()) / 60000;
}

/** Moment on the conference day at the given Oslo wall-clock time, in minutes from midnight */
export function atOsloTime(minutes: number) {
  const guess = new Date(Date.UTC(DAY.year, DAY.month, DAY.date, 0, minutes));
  return new Date(guess.getTime() - getOsloOffsetMinutes(guess) * 60000);
}

export const CONFERENCE = {
  name: 'Northbound',
  year: DAY.year,
  venue: 'Bryggehallen',
  city: 'Oslo',
  email: 'hello@northbound.example',
  doorsOpen: atOsloTime(8 * 60 + 30),
  keynoteStart: atOsloTime(9 * 60 + 15),
  end: atOsloTime(23 * 60),
};

export const DATE_LABEL = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: TIME_ZONE,
}).format(CONFERENCE.keynoteStart);

export const SHORT_DATE_LABEL = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: TIME_ZONE,
}).format(CONFERENCE.keynoteStart);

export function formatTime(minutes: number) {
  const hours = Math.floor(minutes / 60);
  return `${String(hours).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

export function formatNok(amount: number) {
  return `${Math.round(amount).toLocaleString('nb-NO')} NOK`;
}
