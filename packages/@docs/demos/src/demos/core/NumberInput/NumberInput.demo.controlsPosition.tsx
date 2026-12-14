import { NumberInput } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { NumberInput } from '@mantine/core';

function Demo() {
  return (
    <NumberInput
      label="Tickets"
      placeholder="Tickets"
      controlsPosition="sides"
      defaultValue={1}
      min={1}
      max={10}
      allowDecimal={false}
    />
  );
}
`;

function Demo() {
  return (
    <NumberInput
      label="Tickets"
      placeholder="Tickets"
      controlsPosition="sides"
      defaultValue={1}
      min={1}
      max={10}
      allowDecimal={false}
    />
  );
}

export const controlsPosition: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
  maxWidth: 340,
};
