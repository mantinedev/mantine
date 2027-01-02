import { DateInput } from '@mantine/dates';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { DateInput } from '@mantine/dates';

function Demo() {
  return (
    <>
      <DateInput defaultLevel="decade" label="Decade level" placeholder="Pick date" mb="md" />
      <DateInput defaultLevel="year" label="Year level" placeholder="Pick date" />
    </>
  );
}
`;

function Demo() {
  return (
    <>
      <DateInput defaultLevel="decade" label="Decade level" placeholder="Pick date" mb="md" />
      <DateInput defaultLevel="year" label="Year level" placeholder="Pick date" />
    </>
  );
}

export const defaultLevel: MantineDemo = {
  type: 'code',
  centered: true,
  maxWidth: 400,
  component: Demo,
  code,
};
