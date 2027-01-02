import dayjs from 'dayjs';
import { DateInput } from '@mantine/dates';
import { MantineDemo } from '@mantinex/demo';

const code = `
import dayjs from 'dayjs';
import { DateInput } from '@mantine/dates';

function Demo() {
  return (
    <DateInput
      label="Date input"
      placeholder="Pick a weekday"
      excludeDate={(date) => [0, 6].includes(dayjs(date).day())}
    />
  );
}
`;

function Demo() {
  return (
    <DateInput
      label="Date input"
      placeholder="Pick a weekday"
      excludeDate={(date) => [0, 6].includes(dayjs(date).day())}
    />
  );
}

export const excludeDate: MantineDemo = {
  type: 'code',
  centered: true,
  maxWidth: 400,
  component: Demo,
  code,
};
