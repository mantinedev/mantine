import { distanceFrom, formatDate, parseNaturalDate, suggestDates } from './date-language';

const now = new Date(2026, 9, 26, 12);
const parse = (phrase: string) => parseNaturalDate(phrase, now);
const parts = (phrase: string) => {
  const date = parse(phrase)?.date;
  return (
    date && [
      date.getFullYear(),
      date.getMonth() + 1,
      date.getDate(),
      date.getHours(),
      date.getMinutes(),
    ]
  );
};

describe('natural date parser', () => {
  it('supports relative days and end-of-day defaults', () => {
    expect(parts('today')).toEqual([2026, 10, 26, 23, 59]);
    expect(parts('Tomorrow')).toEqual([2026, 10, 27, 23, 59]);
    expect(parts('yesterday')).toEqual([2026, 10, 25, 23, 59]);
    expect(parse('today')?.date.getMilliseconds()).toBe(999);
  });

  it('treats bare and next weekdays differently', () => {
    expect(parts('fri')).toEqual([2026, 10, 30, 23, 59]);
    expect(parts('next friday')).toEqual([2026, 11, 6, 23, 59]);
    expect(parts('monday')).toEqual([2026, 11, 2, 23, 59]);
  });

  it('starts weeks on Monday and finds month boundaries', () => {
    expect(parts('next week')).toEqual([2026, 11, 2, 23, 59]);
    expect(parts('end of week')).toEqual([2026, 11, 1, 23, 59]);
    expect(parts('next month')).toEqual([2026, 11, 1, 23, 59]);
    expect(parts('end of month')).toEqual([2026, 10, 31, 23, 59]);
  });

  it('handles days, weeks and clamped months', () => {
    expect(parts('in 3 days')).toEqual([2026, 10, 29, 23, 59]);
    expect(parts('2 weeks from now')).toEqual([2026, 11, 9, 23, 59]);
    expect(parts('in 1 month')).toEqual([2026, 11, 26, 23, 59]);
    const endOfJanuary = new Date(2026, 0, 31, 12);
    expect(parseNaturalDate('in 1 month', endOfJanuary)?.date.getDate()).toBe(28);
  });

  it('accepts named, slash and ISO dates with next-year rollover', () => {
    expect(parts('mar 5')).toEqual([2027, 3, 5, 23, 59]);
    expect(parts('5 march')).toEqual([2027, 3, 5, 23, 59]);
    expect(parts('march 5 2027')).toEqual([2027, 3, 5, 23, 59]);
    expect(parts('2027-03-05')).toEqual([2027, 3, 5, 23, 59]);
    expect(parts('3/5')).toEqual([2027, 3, 5, 23, 59]);
    expect(parse('feb 29 2027')).toBeNull();
    expect(parse('2027-02-29')).toBeNull();
    expect(parse('13/5')).toBeNull();
  });

  it('attaches times after the phrase', () => {
    expect(parts('friday at 3pm')).toEqual([2026, 10, 30, 15, 0]);
    expect(parts('tomorrow 3:30pm')).toEqual([2026, 10, 27, 15, 30]);
    expect(parts('today 15:30')).toEqual([2026, 10, 26, 15, 30]);
    expect(parts('tomorrow noon')).toEqual([2026, 10, 27, 12, 0]);
    expect(parts('tomorrow midnight')).toEqual([2026, 10, 27, 0, 0]);
    expect(parts('3pm today')).toEqual([2026, 10, 26, 15, 0]);
    expect(parse('today at 25:00')).toBeNull();
    expect(parse('25pm today')).toBeNull();
  });

  it('reports time only when explicitly provided', () => {
    expect(parse('tomorrow')?.hasTime).toBe(false);
    expect(parse('tomorrow at 3pm')?.hasTime).toBe(true);
    expect(formatDate(parse('friday at 3pm')!)).toMatch(/Fri, Oct 30.*3:00 PM/);
  });

  it('rejects nonexistent local times on spring-forward day', () => {
    if (Intl.DateTimeFormat().resolvedOptions().timeZone !== 'America/New_York') {
      return;
    }
    expect(parse('2027-03-14 at 2:30am')).toBeNull();
    expect(parse('2027-03-14 at 3:30am')?.date.getHours()).toBe(3);
    expect(parse('2027-11-07 at 1:30am')?.date.getHours()).toBe(1);
  });
});

describe('suggestions', () => {
  it('shows four presets when empty', () => {
    expect(suggestDates('', now).map((item) => item.phrase)).toEqual([
      'Today',
      'Tomorrow',
      'Next week',
      'End of month',
    ]);
  });

  it('completes next-week and numeric phrases', () => {
    expect(suggestDates('ne', now).map((item) => item.phrase)).toContain('Next week');
    expect(suggestDates('3', now).map((item) => item.phrase)).toEqual([
      'In 3 days',
      'In 3 weeks',
      'In 3 months',
      '3pm today',
      '3am today',
    ]);
  });

  it('offers morning and afternoon completions of a partial time', () => {
    expect(suggestDates('fri 5', now).map((item) => item.phrase)).toEqual([
      'Friday at 5pm',
      'Friday at 5am',
    ]);
  });

  it('never describes a supported date as unparseable', () => {
    for (const phrase of ['tomorrow at 3pm', 'mar 5', '2027-03-05', 'in 40 days']) {
      expect(suggestDates(phrase, now).length).toBeGreaterThan(0);
    }
    expect(suggestDates('mar', now)[0].phrase).toBe('March 1');
  });

  it('formats relative distance by calendar day, not hours', () => {
    expect(distanceFrom(parse('in 4 days')!.date, now)).toBe('in 4 days');
    expect(distanceFrom(parse('yesterday')!.date, now)).toBe('yesterday');
  });
});
