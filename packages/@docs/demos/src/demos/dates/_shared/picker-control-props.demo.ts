import dayjs from 'dayjs';
import { createPickerDemo } from './create-picker-demo';

const dayjsImport = "import dayjs from 'dayjs';\n";

export function getDayControlPropsDemo(Component: React.FC<any>, label?: string) {
  return createPickerDemo(Component, label)(
    {
      defaultDate: '2026-02-01',
      getDayProps: (date: string) => ({
        style:
          dayjs(date).day() === 5 ? { fontWeight: 700, textDecoration: 'underline' } : undefined,
      }),
      getMonthControlProps: (date: string) => ({ disabled: dayjs(date).month() === 5 }),
      getYearControlProps: (date: string) => ({ disabled: dayjs(date).year() === 2027 }),
    },
    `defaultDate="2026-02-01"
      getDayProps={(date) => ({
        style: dayjs(date).day() === 5
          ? { fontWeight: 700, textDecoration: 'underline' }
          : undefined,
      })}
      getMonthControlProps={(date) => ({ disabled: dayjs(date).month() === 5 })}
      getYearControlProps={(date) => ({ disabled: dayjs(date).year() === 2027 })}`,
    dayjsImport
  );
}

export function getMonthControlPropsDemo(Component: React.FC<any>, label?: string) {
  return createPickerDemo(Component, label)(
    {
      defaultDate: '2026-01-01',
      getMonthControlProps: (date: string) => ({ disabled: dayjs(date).month() === 5 }),
      getYearControlProps: (date: string) => ({ disabled: dayjs(date).year() === 2027 }),
    },
    `defaultDate="2026-01-01"
      getMonthControlProps={(date) => ({ disabled: dayjs(date).month() === 5 })}
      getYearControlProps={(date) => ({ disabled: dayjs(date).year() === 2027 })}`,
    dayjsImport
  );
}

export function getQuarterControlPropsDemo(Component: React.FC<any>, label?: string) {
  return createPickerDemo(Component, label)(
    {
      defaultDate: '2026-01-01',
      getQuarterControlProps: (date: string) => ({ disabled: dayjs(date).month() === 9 }),
      getYearControlProps: (date: string) => ({ disabled: dayjs(date).year() === 2027 }),
    },
    `defaultDate="2026-01-01"
      getQuarterControlProps={(date) => ({ disabled: dayjs(date).month() === 9 })}
      getYearControlProps={(date) => ({ disabled: dayjs(date).year() === 2027 })}`,
    dayjsImport
  );
}

export function getYearControlPropsDemo(Component: React.FC<any>, label?: string) {
  return createPickerDemo(Component, label)(
    {
      defaultDate: '2026-01-01',
      getYearControlProps: (date: string) => ({ disabled: dayjs(date).year() === 2027 }),
    },
    `defaultDate="2026-01-01"
      getYearControlProps={(date) => ({ disabled: dayjs(date).year() === 2027 })}`,
    dayjsImport
  );
}
