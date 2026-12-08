import { datetime, Frequency, RRule, RRuleSet, rrulestr } from './index';

describe('@mantine/schedule/rrule', () => {
  it('round-trips and queries the last working day of each month', () => {
    const text =
      'DTSTART:20240201T090000Z\nRRULE:FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1;COUNT=3';
    const rule = RRule.fromString(text);
    const dates = [datetime(2024, 2, 29, 9), datetime(2024, 3, 29, 9), datetime(2024, 4, 30, 9)];
    expect(rule.toString()).toBe(text);
    expect(rule.all()).toEqual(dates);
    expect(rule.between(dates[0], dates[2])).toEqual([dates[1]]);
    expect(rule.between(dates[0], dates[2], true)).toEqual(dates);
    expect(rule.before(dates[0])).toBeNull();
    expect(rule.after(dates[0])).toEqual(dates[1]);
  });

  it('combines inclusion and exclusion rules and dates', () => {
    const text = [
      'DTSTART:20240301T090000Z',
      'RRULE:FREQ=DAILY;COUNT=4',
      'EXRULE:FREQ=WEEKLY;BYDAY=SU',
      'RDATE:20240308T090000Z',
      'EXDATE:20240302T090000Z',
    ].join('\n');
    const set = rrulestr(text);
    expect(set).toBeInstanceOf(RRuleSet);
    const dates = [1, 4, 8].map((day) => datetime(2024, 3, day, 9));
    expect(set.all()).toEqual(dates);
    expect(rrulestr(set.toString()).between(dates[0], dates[2], true)).toEqual(dates);
  });

  it('supports the natural language API and ordinal weekdays', () => {
    const rule = RRule.fromText('every month on the last Friday for 3 times');
    expect(rule.options.freq).toBe(Frequency.MONTHLY);
    expect(rule.origOptions.byweekday).toEqual([RRule.FR.nth(-1)]);
    expect(rule.toText()).toBe('every month on the last Friday for 3 times');
  });
});
