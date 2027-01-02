import { DateInput } from '@mantine/dates';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { DateInput } from '@mantine/dates';

function Demo() {
  return (
    <DateInput
      label="Date input"
      placeholder="Pick date"
      defaultLevel="decade"
      yearsListFormat="YY"
      monthsListFormat="MM"
    />
  );
}
`;

function Demo() {
  return (
    <DateInput
      label="Date input"
      placeholder="Pick date"
      defaultLevel="decade"
      yearsListFormat="YY"
      monthsListFormat="MM"
    />
  );
}

export const listFormat: MantineDemo = {
  type: 'code',
  centered: true,
  maxWidth: 400,
  component: Demo,
  code,
};
