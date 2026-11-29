import { NumberInput } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { NumberInput } from '@mantine/core';

function Demo() {
  return <NumberInput label="Amount" defaultValue={100} selectAllOnFocus />;
}
`;

function Demo() {
  return <NumberInput label="Amount" defaultValue={100} selectAllOnFocus />;
}

export const selectAllOnFocus: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
  maxWidth: 360,
};
