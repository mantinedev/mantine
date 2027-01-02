import { DateInput } from '@mantine/dates';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { DateInput } from '@mantine/dates';

function Demo() {
  return (
    <>
      <DateInput maxLevel="year" label="Up to year view" placeholder="Pick date" mb="md" />
      <DateInput maxLevel="month" label="Month view only" placeholder="Pick date" />
    </>
  );
}
`;

function Demo() {
  return (
    <>
      <DateInput maxLevel="year" label="Up to year view" placeholder="Pick date" mb="md" />
      <DateInput maxLevel="month" label="Month view only" placeholder="Pick date" />
    </>
  );
}

export const maxLevel: MantineDemo = {
  type: 'code',
  centered: true,
  maxWidth: 400,
  component: Demo,
  code,
};
