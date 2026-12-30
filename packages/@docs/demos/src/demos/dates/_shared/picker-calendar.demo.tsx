import dayjs from 'dayjs';
import 'dayjs/locale/ru';
import { Indicator } from '@mantine/core';
import { createPickerDemo } from './create-picker-demo';
import { getDayControlPropsDemo } from './picker-control-props.demo';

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
      styles: {
        calendarHeaderLevel: { flex: 'initial', paddingInline: 8, marginInlineEnd: 'auto' },
      },
    },
    `headerControlsOrder={['level', 'previous', 'next']}
      styles={{
        calendarHeaderLevel: {
          flex: 'initial',
          paddingInline: 8,
          marginInlineEnd: 'auto',
        },
      }}`
  );
}

export function getPickerCalendarDemos(Component: React.FC<any>, label?: string) {
  const demo = createPickerDemo(Component, label);
  return {
    ...getPickerCalendarSettingsDemos(Component, label),
    controlProps: getDayControlPropsDemo(Component, label),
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
