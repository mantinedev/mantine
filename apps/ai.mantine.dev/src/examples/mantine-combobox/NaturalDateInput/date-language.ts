export interface ResolvedDate {
  date: Date;
  hasTime: boolean;
}

export interface DateSuggestion extends ResolvedDate {
  phrase: string;
}

const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const MONTHS = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
];

function calendarDate(year: number, month: number, day: number): Date | null {
  const result = new Date(year, month, day);
  return result.getFullYear() === year && result.getMonth() === month && result.getDate() === day
    ? result
    : null;
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

function mondayOf(date: Date): Date {
  return addDays(date, -((date.getDay() + 6) % 7));
}

function monthIndex(text: string): number {
  return MONTHS.findIndex((month) => month === text || month.slice(0, 3) === text);
}

function weekdayIndex(text: string): number {
  return WEEKDAYS.findIndex((day) => day === text || day.slice(0, 3) === text);
}

function parseClock(text: string): { hours: number; minutes: number } | null {
  if (text === 'noon') {
    return { hours: 12, minutes: 0 };
  }
  if (text === 'midnight') {
    return { hours: 0, minutes: 0 };
  }
  const match = /^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/.exec(text);
  if (!match) {
    return null;
  }
  const hour = Number(match[1]);
  const minute = Number(match[2] ?? 0);
  const meridiem = match[3];
  if (minute > 59 || (meridiem && (hour < 1 || hour > 12)) || (!meridiem && hour > 23)) {
    return null;
  }
  return {
    hours: meridiem ? (hour % 12) + (meridiem === 'pm' ? 12 : 0) : hour,
    minutes: minute,
  };
}

function parseDay(phrase: string, today: Date): Date | null {
  if (phrase === 'today') {
    return today;
  }
  if (phrase === 'tomorrow') {
    return addDays(today, 1);
  }
  if (phrase === 'yesterday') {
    return addDays(today, -1);
  }

  const weekday = /^(next )?([a-z]+)$/.exec(phrase);
  if (weekday) {
    const index = weekdayIndex(weekday[2]);
    if (index !== -1) {
      if (weekday[1]) {
        return addDays(mondayOf(today), 7 + ((index + 6) % 7));
      }
      return addDays(today, ((index - today.getDay() + 6) % 7) + 1);
    }
  }

  if (phrase === 'next week') {
    return addDays(mondayOf(today), 7);
  }
  if (phrase === 'end of week') {
    return addDays(mondayOf(today), 6);
  }
  if (phrase === 'next month') {
    return new Date(today.getFullYear(), today.getMonth() + 1, 1);
  }
  if (phrase === 'end of month') {
    return new Date(today.getFullYear(), today.getMonth() + 1, 0);
  }

  const relative =
    /^(?:in (\d+) (days?|weeks?|months?)|(\d+) (days?|weeks?|months?) from now)$/.exec(phrase);
  if (relative) {
    const amount = Number(relative[1] ?? relative[3]);
    const unit = relative[2] ?? relative[4];
    if (amount > 10000) {
      return null;
    }
    if (unit.startsWith('day')) {
      return addDays(today, amount);
    }
    if (unit.startsWith('week')) {
      return addDays(today, amount * 7);
    }
    const target = new Date(today.getFullYear(), today.getMonth() + amount, 1);
    return new Date(
      target.getFullYear(),
      target.getMonth(),
      Math.min(today.getDate(), new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate())
    );
  }

  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(phrase);
  if (iso) {
    return calendarDate(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
  }

  const slash = /^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?$/.exec(phrase);
  const named = /^(?:(\d{1,2}) ([a-z]+)|([a-z]+) (\d{1,2}))(?: (\d{4}))?$/.exec(phrase);
  const month = slash ? Number(slash[1]) - 1 : named ? monthIndex(named[2] ?? named[3]) : -1;
  const day = slash ? Number(slash[2]) : named ? Number(named[1] ?? named[4]) : 0;
  const year = slash?.[3] ?? named?.[5];
  if (month < 0 || month > 11 || day < 1 || day > 31) {
    return null;
  }
  if (year) {
    return calendarDate(Number(year), month, day);
  }
  for (
    let candidateYear = today.getFullYear();
    candidateYear <= today.getFullYear() + 8;
    candidateYear += 1
  ) {
    const candidate = calendarDate(candidateYear, month, day);
    if (candidate && candidate >= today) {
      return candidate;
    }
  }
  return null;
}

export function parseNaturalDate(input: string, now = new Date()): ResolvedDate | null {
  let phrase = input.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!phrase) {
    return null;
  }
  let clock: ReturnType<typeof parseClock> = null;
  const leading =
    /^((?:\d{1,2}(?::\d{2})?\s*(?:am|pm))|noon|midnight) (today|tomorrow|yesterday)$/.exec(phrase);
  if (leading) {
    clock = parseClock(leading[1]);
    if (!clock) {
      return null;
    }
    phrase = leading[2];
  } else {
    const time =
      /^(.*?)\s+(?:at\s+)?(\d{1,2}(?::\d{2})?\s*(?:am|pm)|\d{1,2}:\d{2}|noon|midnight)$/.exec(
        phrase
      );
    if (time) {
      clock = parseClock(time[2]);
      if (!clock) {
        return null;
      }
      phrase = time[1];
    }
  }
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const date = parseDay(phrase, today);
  if (!date) {
    return null;
  }
  if (clock) {
    const year = date.getFullYear();
    const month = date.getMonth();
    const day = date.getDate();
    date.setHours(clock.hours, clock.minutes, 0, 0);
    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month ||
      date.getDate() !== day ||
      date.getHours() !== clock.hours ||
      date.getMinutes() !== clock.minutes
    ) {
      return null;
    }
  } else {
    date.setHours(23, 59, 59, 999);
  }
  return { date, hasTime: Boolean(clock) };
}

export function formatDate({ date, hasTime }: ResolvedDate): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    ...(hasTime ? { hour: 'numeric', minute: '2-digit' } : {}),
  }).format(date);
}

export function distanceFrom(date: Date, now: Date): string {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const days = Math.round(
    (Date.UTC(end.getFullYear(), end.getMonth(), end.getDate()) -
      Date.UTC(start.getFullYear(), start.getMonth(), start.getDate())) /
      86400000
  );
  if (days === 0) {
    return 'today';
  }
  if (days === 1) {
    return 'tomorrow';
  }
  if (days === -1) {
    return 'yesterday';
  }
  return days > 0 ? `in ${days} days` : `${-days} days ago`;
}

const capitalize = (text: string) => text.replace(/^./, (first) => first.toUpperCase());

export function suggestDates(input: string, now = new Date()): DateSuggestion[] {
  const query = input.trim().toLowerCase().replace(/\s+/g, ' ');
  const presets = ['today', 'tomorrow', 'next week', 'end of month'];
  if (!query) {
    return presets.map((phrase) => ({
      phrase: capitalize(phrase),
      ...parseNaturalDate(phrase, now)!,
    }));
  }
  const partialTime =
    /^(next\s+)?(sun(?:day)?|mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?)\s+(\d{1,2})$/.exec(
      query
    );
  if (partialTime && Number(partialTime[3]) >= 1 && Number(partialTime[3]) <= 12) {
    const day = WEEKDAYS[weekdayIndex(partialTime[2])];
    const base = `${partialTime[1] ?? ''}${day}`;
    return ['pm', 'am']
      .map((period) => `${base} at ${partialTime[3]}${period}`)
      .map((phrase) => ({
        phrase: capitalize(phrase),
        ...parseNaturalDate(phrase, now)!,
      }));
  }
  const number = /^(?:in\s+)?(\d{1,3})$/.exec(query);
  if (number) {
    const n = Number(number[1]);
    const phrases = [
      `in ${n} days`,
      `in ${n} weeks`,
      `in ${n} months`,
      `${n}pm today`,
      `${n}am today`,
    ];
    return phrases.flatMap((phrase) => {
      const resolved = parseNaturalDate(phrase, now);
      return resolved ? [{ phrase: capitalize(phrase), ...resolved }] : [];
    });
  }
  const month = monthIndex(query);
  if (month !== -1) {
    const name = MONTHS[month];
    return [1, 5, 10, 15, 20]
      .map((day) => `${name} ${day}`)
      .map((phrase) => ({
        phrase: capitalize(phrase),
        ...parseNaturalDate(phrase, now)!,
      }));
  }
  const phrases = [
    ...presets,
    'yesterday',
    'end of week',
    'next month',
    ...WEEKDAYS.map((day) => `next ${day}`),
    ...WEEKDAYS,
    ...Array.from({ length: 31 }, (_, i) => `in ${i + 1} days`),
    ...Array.from({ length: 12 }, (_, i) => `in ${i + 1} weeks`),
    ...Array.from({ length: 12 }, (_, i) => `in ${i + 1} months`),
  ];
  const matches = phrases
    .filter((phrase) => phrase.startsWith(query))
    .slice(0, 5)
    .map((phrase) => ({ phrase: capitalize(phrase), ...parseNaturalDate(phrase, now)! }));
  const parsed = parseNaturalDate(query, now);
  return matches.length === 0 && parsed ? [{ phrase: capitalize(query), ...parsed }] : matches;
}
