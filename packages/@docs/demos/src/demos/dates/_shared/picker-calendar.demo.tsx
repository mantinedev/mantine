import dayjs from 'dayjs';
import 'dayjs/locale/ru';
import { Indicator } from '@mantine/core';
import { createPickerDemo } from './create-picker-demo';

export function getPickerLocaleDemo(Component: React.FC<any>, label?: string) {
  return createPickerDemo(Component, label)(
    { locale: 'ru' },
    'locale="ru"',
    "import 'dayjs/locale/ru';\n"
  );
}

export function getPickerDecadeDemo(Component: React.FC<any>, label: string) {
  return createPickerDemo(Component, label)({ defaultLevel: 'decade' }, 'defaultLevel="decade"');
}

export function getPickerCalendarSettingsDemos(Component: React.FC<any>, label?: string) {
  const demo = createPickerDemo(Component, label);
  return {
    defaultLevel: demo({ defaultLevel: 'year' }, 'defaultLevel="year"'),
    maxLevel: demo({ maxLevel: 'year' }, 'maxLevel="year"'),
    firstDayOfWeek: demo({ firstDayOfWeek: 0 }, 'firstDayOfWeek={0}'),
  };
}

export function getPickerHeaderDemo(Component: React.FC<any>, label?: string) {
  return createPickerDemo(Component, label)(
    {
      headerControlsOrder: ['level', 'previous', 'next'],
      styles: { calendarHeaderLevel: { justifyContent: 'flex-start' } },
    },
    `headerControlsOrder={['level', 'previous', 'next']}
      styles={{ calendarHeaderLevel: { justifyContent: 'flex-start' } }}`
  );
}

export function getPickerCalendarDemos(Component: React.FC<any>, label?: string) {
  const demo = createPickerDemo(Component, label);
  return {
    ...getPickerCalendarSettingsDemos(Component, label),
    controlProps: demo(
      {
        defaultDate: '2026-02-01',
        getDayProps: (date: string) => ({
          style: { fontWeight: dayjs(date).date() === 13 ? 700 : undefined },
        }),
        getMonthControlProps: (date: string) => ({ disabled: dayjs(date).month() === 5 }),
        getYearControlProps: (date: string) => ({ disabled: dayjs(date).year() === 2027 }),
      },
      `defaultDate="2026-02-01"
      getDayProps={(date) => ({
        style: { fontWeight: dayjs(date).date() === 13 ? 700 : undefined },
      })}
      getMonthControlProps={(date) => ({ disabled: dayjs(date).month() === 5 })}
      getYearControlProps={(date) => ({ disabled: dayjs(date).year() === 2027 })}`,
      "import dayjs from 'dayjs';\n"
    ),
    excludeDate: demo(
      { excludeDate: (date: string) => [0, 6].includes(dayjs(date).day()) },
      'excludeDate={(date) => [0, 6].includes(dayjs(date).day())}',
      "import dayjs from 'dayjs';\n"
    ),
    hideOutsideDates: demo({ hideOutsideDates: true }, 'hideOutsideDates'),
    hideWeekdays: demo({ hideWeekdays: true }, 'hideWeekdays'),
    weekendDays: demo({ weekendDays: [1, 2] }, 'weekendDays={[1, 2]}'),
    labelFormat: demo(
      { monthLabelFormat: 'MM/YY', yearLabelFormat: 'YYYY [year]', decadeLabelFormat: 'YY' },
      `monthLabelFormat="MM/YY"
      yearLabelFormat="YYYY [year]"
      decadeLabelFormat="YY"`
    ),
    listFormat: demo(
      { defaultLevel: 'year', monthsListFormat: 'MM', yearsListFormat: 'YY' },
      `defaultLevel="year"
      monthsListFormat="MM"
      yearsListFormat="YY"`
    ),
    renderDay: demo(
      {
        renderDay: (date: string) => {
          const day = dayjs(date).date();
          return (
            <Indicator size={6} color="red" offset={-5} disabled={day !== 16}>
              <span>{day}</span>
            </Indicator>
          );
        },
      },
      `renderDay={(date) => {
        const day = dayjs(date).date();
        return (
          <Indicator size={6} color="red" offset={-5} disabled={day !== 16}>
            <span>{day}</span>
          </Indicator>
        );
      }}`,
      "import dayjs from 'dayjs';\nimport { Indicator } from '@mantine/core';\n"
    ),
    headerControlsOrder: getPickerHeaderDemo(Component, label),
    locale: getPickerLocaleDemo(Component, label),
  };
}
