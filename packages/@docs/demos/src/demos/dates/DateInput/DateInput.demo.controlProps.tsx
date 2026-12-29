import dayjs from 'dayjs';
import { DateInput, DateInputProps } from '@mantine/dates';
import { MantineDemo } from '@mantinex/demo';

const code = `
import dayjs from 'dayjs';
import { DateInput, DateInputProps } from '@mantine/dates';

const getDayProps: DateInputProps['getDayProps'] = (date) => {
  const day = dayjs(date);
  if (day.day() === 5 && day.date() === 13) {
    return {
      style: {
        backgroundColor: 'var(--mantine-color-red-filled)',
        color: 'var(--mantine-color-white)',
      },
    };
  }

  return {};
};

function Demo() {
  return (
    <DateInput
      label="Date input"
      placeholder="Pick date"
      defaultDate="2026-02-01"
      getDayProps={getDayProps}
      getMonthControlProps={(date) => ({ disabled: dayjs(date).month() === 5 })}
      getYearControlProps={(date) => ({ disabled: dayjs(date).year() === 2027 })}
    />
  );
}
`;

const getDayProps: DateInputProps['getDayProps'] = (date) => {
  const day = dayjs(date);
  if (day.day() === 5 && day.date() === 13) {
    return {
      style: {
        backgroundColor: 'var(--mantine-color-red-filled)',
        color: 'var(--mantine-color-white)',
      },
    };
  }

  return {};
};

function Demo() {
  return (
    <DateInput
      label="Date input"
      placeholder="Pick date"
      defaultDate="2026-02-01"
      getDayProps={getDayProps}
      getMonthControlProps={(date) => ({ disabled: dayjs(date).month() === 5 })}
      getYearControlProps={(date) => ({ disabled: dayjs(date).year() === 2027 })}
    />
  );
}

export const controlProps: MantineDemo = {
  type: 'code',
  centered: true,
  maxWidth: 400,
  component: Demo,
  code,
};
