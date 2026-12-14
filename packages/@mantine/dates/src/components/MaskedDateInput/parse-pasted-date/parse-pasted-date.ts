import { ParsedDate, parseDateString } from '../parse-date-string/parse-date-string';

interface PasteFormat {
  fieldsOrder: ('day' | 'month' | 'year')[];
  dateSeparator: string;
  timeSeparator: string;
  withTime: boolean;
  withSeconds: boolean;
  format: '12h' | '24h';
  amPmLabels: { am: string; pm: string };
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function parsePastedDate(input: string, options: PasteFormat): ParsedDate | null {
  const value = input.trim();
  if (/^\d{4}-(?:0?[1-9]|1[0-2])-\d{1,2}(?:[ T]\d{1,2}:\d{1,2}(?::\d{1,2})?)?$/.test(value)) {
    return parseDateString(value.replace('T', ' '));
  }

  const { fieldsOrder, dateSeparator, timeSeparator, withTime, withSeconds, format, amPmLabels } =
    options;
  if (fieldsOrder.length !== 3) {
    return null;
  }

  const datePattern = fieldsOrder
    .map((field) => (field === 'year' ? '(\\d{4})' : dateSeparator ? '(\\d{1,2})' : '(\\d{2})'))
    .join(escapeRegex(dateSeparator));
  const timeField = timeSeparator ? '(\\d{1,2})' : '(\\d{2})';
  const timePattern = Array(withSeconds ? 3 : 2)
    .fill(timeField)
    .join(escapeRegex(timeSeparator));
  const period =
    format === '12h' ? `\\s*(${escapeRegex(amPmLabels.am)}|${escapeRegex(amPmLabels.pm)})` : '';
  const match = new RegExp(
    `^${datePattern}${withTime ? `\\s+${timePattern}${period}` : ''}$`,
    'i'
  ).exec(value);

  if (!match) {
    return null;
  }

  const date = { day: 0, month: 0, year: 0 };
  fieldsOrder.forEach((field, index) => {
    date[field] = Number(match[index + 1]);
  });

  let hours = withTime ? Number(match[4]) : null;
  if (hours !== null && format === '12h') {
    if (hours < 1 || hours > 12) {
      return null;
    }

    const isPm = match[withSeconds ? 7 : 6].toLowerCase() === amPmLabels.pm.toLowerCase();
    hours = (hours % 12) + (isPm ? 12 : 0);
  }

  return {
    ...date,
    hours,
    minutes: withTime ? Number(match[5]) : null,
    seconds: withTime && withSeconds ? Number(match[6]) : null,
  };
}
