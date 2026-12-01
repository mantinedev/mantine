import { parseDateString } from '../parse-date-string/parse-date-string';

const TIME =
  '(?<h>[01]?\\d|2[0-3])(?<rest>\\s*(?<ts>[:.h])\\s*[0-5]\\d(?:\\s*\\k<ts>\\s*[0-5]\\d)?)\\s*(?<label>\\p{L}\\D*)?';

const getLetters = (value = '') => value.replace(/[^\p{L}\p{M}]/gu, '').toLowerCase();

/** Reads dates in `fieldsOrder` or year-month-day order with optional time, passes other values to `parseDateString` */
export function parsePastedDate(value: string, fieldsOrder: string[], amPm: string[]) {
  const text = value.trim();
  const isIso = /^\d{4}\D/.test(text) && (text[4] === '-' || fieldsOrder[0] !== 'year');
  const date = (isIso ? ['year', 'month', 'day'] : fieldsOrder)
    .map((field) => `(?<${field}>${field === 'year' ? '(?!1[0-2])\\d{4}' : '\\d\\d|\\d(?!\\d)'})`)
    .join('\\k<separator>');
  const match = text.match(
    new RegExp(`^(?=\\d{1,4}(?<separator>\\D*))${date}(?:,?\\s+${TIME})?$`, 'u')
  )?.groups;
  const period = amPm.map(getLetters).indexOf(getLetters(match?.label));

  if (!match || (match.label && (period < 0 || (period === 0 && Number(match.h) > 12)))) {
    return parseDateString(text);
  }

  const { year, month, day, h, rest = '', label } = match;
  const hours = label ? (Number(h) % 12) + period * 12 : h;
  return parseDateString(`${year}-${month}-${day} ${h ? hours + rest.replace(/\D+/g, ':') : ''}`);
}
