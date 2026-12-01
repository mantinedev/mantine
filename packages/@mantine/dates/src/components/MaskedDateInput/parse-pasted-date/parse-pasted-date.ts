import { parseDateString } from '../parse-date-string/parse-date-string';

const getLetters = (value = '') => value.replace(/[^\p{L}]/gu, '').toLowerCase();

/** Reads dates in `fieldsOrder` or year-month-day order with any separators and optional time, passes other values to `parseDateString` */
export function parsePastedDate(
  value: string,
  fieldsOrder: string[],
  amPmLabels: { am: string; pm: string }
) {
  const text = value.trim();
  const isIso = /^\d{4}\D/.test(text) && (text[4] === '-' || fieldsOrder[0] !== 'year');
  const date = (isIso ? ['year', 'month', 'day'] : fieldsOrder)
    .map((field) => `(?<${field}>${field === 'year' ? '\\d{4}' : '\\d\\d|\\d(?!\\d)'})`)
    .join('\\D*');
  const time = '(?<h>[01]?\\d|2[0-3])(?<rest>(?:\\D+[0-5]\\d){1,2})\\s*(?<label>\\p{L}\\D*)?';
  const match = new RegExp(`^${date}(?:,?\\s+${time})?$`, 'u').exec(text)?.groups;
  const label = getLetters(match?.label);
  const isPm = label !== '' && label === getLetters(amPmLabels.pm);
  const isAm = label !== '' && label === getLetters(amPmLabels.am);

  if (!match || (label && !isPm && (!isAm || Number(match.h) > 12))) {
    return parseDateString(text);
  }

  const { year, month, day, h, rest = '' } = match;
  const hours = isPm ? (Number(h) % 12) + 12 : Number(h) % (isAm ? 12 : 24);
  return parseDateString(
    `${year}-${month}-${day}${h ? ` ${hours}${rest.replace(/\D+/g, ':')}` : ''}`
  );
}
