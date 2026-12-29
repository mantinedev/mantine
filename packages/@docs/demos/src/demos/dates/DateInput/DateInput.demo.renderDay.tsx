import dayjs from 'dayjs';
import { Indicator } from '@mantine/core';
import { DateInput, DateInputProps } from '@mantine/dates';
import { MantineDemo } from '@mantinex/demo';

const code = `
import dayjs from 'dayjs';
import { Indicator } from '@mantine/core';
import { DateInput, DateInputProps } from '@mantine/dates';

const dayRenderer: DateInputProps['renderDay'] = (date) => {
  const day = dayjs(date).date();
  return (
    <Indicator size={6} color="red" offset={-5} disabled={day !== 16}>
      <span>{day}</span>
    </Indicator>
  );
};

function Demo() {
  return <DateInput label="Date input" placeholder="Pick date" renderDay={dayRenderer} />;
}
`;

const dayRenderer: DateInputProps['renderDay'] = (date) => {
  const day = dayjs(date).date();
  return (
    <Indicator size={6} color="red" offset={-5} disabled={day !== 16}>
      <span>{day}</span>
    </Indicator>
  );
};

function Demo() {
  return <DateInput label="Date input" placeholder="Pick date" renderDay={dayRenderer} />;
}

export const renderDay: MantineDemo = {
  type: 'code',
  centered: true,
  maxWidth: 400,
  component: Demo,
  code,
};
