import { DateInput } from '@mantine/dates';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { DateInput } from '@mantine/dates';

function Demo() {
  return <DateInput withWeekNumbers label="With week numbers" placeholder="Pick date" />;
}
`;

function Demo() {
  return <DateInput withWeekNumbers label="With week numbers" placeholder="Pick date" />;
}

export const withWeekNumbers: MantineDemo = {
  type: 'code',
  centered: true,
  maxWidth: 400,
  component: Demo,
  code,
};
