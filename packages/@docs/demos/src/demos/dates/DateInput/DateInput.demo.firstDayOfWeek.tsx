import { DateInput } from '@mantine/dates';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { DateInput } from '@mantine/dates';

function Demo() {
  return (
    <>
      <DateInput
        firstDayOfWeek={0}
        label="Week starts on Sunday"
        placeholder="Pick date"
        mb="md"
      />
      <DateInput firstDayOfWeek={6} label="Week starts on Saturday" placeholder="Pick date" />
    </>
  );
}
`;

function Demo() {
  return (
    <>
      <DateInput firstDayOfWeek={0} label="Week starts on Sunday" placeholder="Pick date" mb="md" />
      <DateInput firstDayOfWeek={6} label="Week starts on Saturday" placeholder="Pick date" />
    </>
  );
}

export const firstDayOfWeek: MantineDemo = {
  type: 'code',
  centered: true,
  maxWidth: 400,
  component: Demo,
  code,
};
