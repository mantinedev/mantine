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
  const value = input.replace(/\p{Cf}/gu, '').trim();
  if (/^\d{4}-(?:0?[1-9]|1[0-2])-\d{1,2}(?:[ T]\d{1,2}:\d{1,2}(?::\d{1,2})?)?$/.test(value)) {
    return parseDateString(value.replace('T', ' '));
  }

  const { fieldsOrder, dateSeparator, timeSeparator, withTime, withSeconds, format, amPmLabels } =
    options;
  const isoDateWithZone =
    !withTime &&
    /^\d{4}-\d{2}-\d{2}(?=[T ](?:[01]?\d|2[0-3])(?::[0-5]\d){1,2}(?:[.,]\d+)?(?: ?[ap]m)? ?(?:Z|UTC|GMT)?(?:[+-]\d{2}(?::?\d{2})?)?$)/i.exec(
      value
    )?.[0];
  if (isoDateWithZone) {
    return parseDateString(isoDateWithZone);
  }

  if (fieldsOrder.length !== 3) {
    return null;
  }

  const separator = `(${dateSeparator ? `${escapeRegex(dateSeparator)}|` : ''}[\\p{P}\\p{S}\\p{Zs}]+)`;
  const [first, second, third] = fieldsOrder.map((field) =>
    field === 'year' ? '(\\d{4})' : '(\\d{1,2})'
  );
  const separatedDate = `${first}${separator}${second}\\2${third}`;
  const yearWithoutSeparator = dateSeparator ? '((?:19|20)\\d{2})' : '(\\d{4})';
  const compactDate = fieldsOrder
    .map((field) => (field === 'year' ? yearWithoutSeparator : '(\\d{2})'))
    .join('');
  const dateMatch = new RegExp(`^(?:${separatedDate}|${compactDate})`, 'u').exec(value);
  if (!dateMatch) {
    return null;
  }

  const dateFields = dateMatch[1] ? [1, 3, 4] : [5, 6, 7];
  const timeField = timeSeparator ? '(\\d{1,2})' : '(\\d{2})';
  const timePattern = Array(withSeconds ? 3 : 2)
    .fill(timeField)
    .join(escapeRegex(timeSeparator));
  const period =
    format === '12h' ? `\\s*(${escapeRegex(amPmLabels.am)}|${escapeRegex(amPmLabels.pm)})` : '';
  const match = new RegExp(`^${withTime ? `\\s+${timePattern}${period}` : ''}$`, 'i').exec(
    value.slice(dateMatch[0].length)
  );

  if (!match) {
    return null;
  }

  const date = { day: 0, month: 0, year: 0 };
  fieldsOrder.forEach((field, index) => {
    date[field] = Number(dateMatch[dateFields[index]]);
  });

  let hours = withTime ? Number(match[1]) : null;
  if (hours !== null && format === '12h') {
    if (hours < 1 || hours > 12) {
      return null;
    }

    const isPm = match[withSeconds ? 4 : 3].toLowerCase() === amPmLabels.pm.toLowerCase();
    hours = (hours % 12) + (isPm ? 12 : 0);
  }

  return {
    ...date,
    hours,
    minutes: withTime ? Number(match[2]) : null,
    seconds: withTime && withSeconds ? Number(match[3]) : null,
  };
}
