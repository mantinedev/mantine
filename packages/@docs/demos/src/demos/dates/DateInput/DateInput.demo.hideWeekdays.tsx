import { DateInput } from '@mantine/dates';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { DateInput } from '@mantine/dates';

function Demo() {
  return <DateInput hideWeekdays label="Date input" placeholder="Pick date" />;
}
`;

function Demo() {
  return <DateInput hideWeekdays label="Date input" placeholder="Pick date" />;
}

export const hideWeekdays: MantineDemo = {
  type: 'code',
  centered: true,
  maxWidth: 400,
  component: Demo,
  code,
};
