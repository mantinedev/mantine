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
  const [a, b, c] = (isIso ? ['year', 'month', 'day'] : fieldsOrder).map(
    (field) => `(?<${field}>${field === 'year' ? '(?!1[0-2])\\d{4}' : '\\d\\d|\\d(?!\\d)'})`
  );
  const time =
    '(?<h>[01]?\\d|2[0-3])(?<ts>\\s*[^\\s\\d\\p{Pd}]\\s*|\\s+)(?<m>[0-5]\\d)(?:\\k<ts>(?<s>[0-5]\\d))?\\s*(?<label>\\p{L}\\D*)?';
  const match = new RegExp(`^${a}(?<ds>\\D*)${b}\\k<ds>${c}(?:,?\\s+${time})?$`, 'u').exec(
    text
  )?.groups;
  const period = [amPmLabels.am, amPmLabels.pm].map(getLetters).indexOf(getLetters(match?.label));

  if (!match || (match.label && (period < 0 || (period === 0 && Number(match.h) > 12)))) {
    return parseDateString(text);
  }

  const { year, month, day, h, m, s = '', label } = match;
  const hours = label ? (Number(h) % 12) + period * 12 : h;
  return parseDateString(`${year}-${month}-${day}${h ? ` ${hours}:${m}:${s}` : ''}`);
}
