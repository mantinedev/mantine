import { parseDateString } from '../parse-date-string/parse-date-string';

const TIME =
  '(?:,?\\p{Zs}+(?<h>[01]?\\d|2[0-3])(?<rest>(?<ts>[^\\d\\p{Cc}]+)[0-5]\\d(?:\\k<ts>[0-5]\\d(?:(?!\\k<ts>)\\.\\d+)?)?)\\s*(?<label>\\p{L}\\D*)?)?';

const getLetters = (value = '') => value.replace(/[^\p{L}\p{M}]/gu, '').toLowerCase();

/** Reads dates in `fieldsOrder` or year-month-day order with optional time, reads only the date from other ISO values */
export function parsePastedDate(
  value: string,
  fieldsOrder: string[],
  timeSeparator: string,
  amPm: { am: string; pm: string }
) {
  const text = value.replace(/\p{Cf}/gu, '').trim();
  const isIso = /^\d{4}\D/.test(text) && (text[4] === '-' || fieldsOrder[0] !== 'year');
  const year = /^\d{4}-\d\d-\d\d/.test(text) ? '\\d{4}' : '(?:19|20)\\d\\d';
  const date = (isIso ? ['year', 'month', 'day'] : fieldsOrder)
    .map((field) => `(?<${field}>${field === 'year' ? year : '\\d\\d|\\b\\d\\b'})`)
    .join('\\1');
  const match = text.match(
    new RegExp(`^(?=\\d{1,4}([\\p{P}\\p{S}\\p{Zs}]*))${date}${TIME}$`, 'u')
  )?.groups;
  const period = [amPm.am, amPm.pm].map(getLetters).indexOf(getLetters(match?.label));

  if (
    !match ||
    (match.h && ![':', timeSeparator.trim()].includes(match.ts.trim())) ||
    (match.label && (period < 0 || (period === 0 && Number(match.h) > 12)))
  ) {
    return parseDateString(
      text.match(/^\d{4}-\d\d-\d\d(?=[T ]\d\d?:[\d:.,]*[ A-Z]*([+-][\d:]{2,5})?$)/i)?.[0]
    );
  }

  const { h = '', rest = '', label } = match;
  const time = (label ? (Number(h) % 12) + period * 12 : h) + rest.replace(/\D+/g, ':');
  return parseDateString(`${match.year}-${match.month}-${match.day} ${time}`);
}
