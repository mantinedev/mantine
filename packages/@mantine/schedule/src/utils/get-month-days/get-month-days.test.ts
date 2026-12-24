import { getMonthDays } from './get-month-days';

describe('@mantine/schedule/get-month-days', () => {
  it('does not try to pad an invalid month to six weeks', () => {
    expect(getMonthDays({ month: '', firstDayOfWeek: 1, consistentWeeks: true })).toEqual([]);
  });

  it('returns all month days for given date', () => {
    // February 2021 is ideal month (4 weeks, month starts on monday and ends on sunday)
    const monthDays = getMonthDays({
      month: '2021-02-02',
      firstDayOfWeek: 1,
      consistentWeeks: false,
    });
    expect(monthDays).toHaveLength(4);

    expect(monthDays[0][1]).toStrictEqual('2021-02-02 00:00:00');
    expect(monthDays[0][2]).toStrictEqual('2021-02-03 00:00:00');
    expect(monthDays[1][0]).toStrictEqual('2021-02-08 00:00:00');
    expect(monthDays[2][0]).toStrictEqual('2021-02-15 00:00:00');
    expect(monthDays[monthDays.length - 1][monthDays[0].length - 1]).toStrictEqual(
      '2021-02-28 00:00:00'
    );
  });

  it('returns all month days for given date, first day of week - sunday', () => {
    const monthDays = getMonthDays({
      month: '2021-02-02',
      firstDayOfWeek: 0,
      consistentWeeks: false,
    });
    expect(monthDays).toHaveLength(5);

    expect(monthDays[0][2]).toStrictEqual('2021-02-02 00:00:00');
    expect(monthDays[0][3]).toStrictEqual('2021-02-03 00:00:00');
    expect(monthDays[1][1]).toStrictEqual('2021-02-08 00:00:00');
    expect(monthDays[2][1]).toStrictEqual('2021-02-15 00:00:00');
    expect(monthDays[monthDays.length - 1][0]).toStrictEqual('2021-02-28 00:00:00');
  });

  it('returns outside days for given month', () => {
    // April 2021 has outside days in the beginning and end of month
    const monthDays = getMonthDays({
      month: '2021-04-02',
      firstDayOfWeek: 1,
      consistentWeeks: false,
    });

    expect(monthDays).toHaveLength(5);
    expect(monthDays[0][0]).toStrictEqual('2021-03-29 00:00:00');
    expect(monthDays[0][1]).toStrictEqual('2021-03-30 00:00:00');
    expect(monthDays[monthDays.length - 1][monthDays[0].length - 1]).toStrictEqual(
      '2021-05-02 00:00:00'
    );
  });

  it('returns outside days for given month, first day of the week - sunday', () => {
    const monthDays = getMonthDays({
      month: '2021-04-02',
      firstDayOfWeek: 0,
      consistentWeeks: false,
    });

    expect(monthDays).toHaveLength(5);
    expect(monthDays[0][0]).toStrictEqual('2021-03-28 00:00:00');
    expect(monthDays[0][1]).toStrictEqual('2021-03-29 00:00:00');
    expect(monthDays[monthDays.length - 1][monthDays[0].length - 1]).toStrictEqual(
      '2021-05-01 00:00:00'
    );
  });

  it('supports consistent 6 weeks when consistentWeeks is set', () => {
    const monthDays = getMonthDays({
      month: '2021-02-02',
      firstDayOfWeek: 1,
      consistentWeeks: true,
    });

    expect(monthDays).toHaveLength(6);
    expect(monthDays[0][0]).toStrictEqual('2021-02-01 00:00:00');
    expect(monthDays[monthDays.length - 1][monthDays[0].length - 1]).toStrictEqual(
      '2021-03-14 00:00:00'
    );
  });

  it('supports startFromPreviousMonthDay option', () => {
    // 2026-11-01 is a Sunday, firstDayOfWeek is 0 (Sunday)
    const withOption = getMonthDays({
      month: '2026-11-15',
      firstDayOfWeek: 0,
      consistentWeeks: true,
      startFromPreviousMonthDay: true,
    });
    expect(withOption).toHaveLength(6);
    expect(withOption[0][0]).toStrictEqual('2026-10-25 00:00:00');
    expect(withOption[withOption.length - 1][withOption[0].length - 1]).toStrictEqual(
      '2026-12-05 00:00:00'
    );

    const withoutOption = getMonthDays({
      month: '2026-11-15',
      firstDayOfWeek: 0,
      consistentWeeks: true,
      startFromPreviousMonthDay: false,
    });
    expect(withoutOption).toHaveLength(6);
    expect(withoutOption[0][0]).toStrictEqual('2026-11-01 00:00:00');
    expect(withoutOption[withoutOption.length - 1][withoutOption[0].length - 1]).toStrictEqual(
      '2026-12-12 00:00:00'
    );
  });
});
