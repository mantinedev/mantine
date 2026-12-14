import { Button, Group } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Group, Button, MantineProvider, createTheme } from '@mantine/core';

const theme = createTheme({
  primaryColor: 'coral',
  colors: {
    coral: [
      'oklch(0.97 0.006 351.5)',
      'oklch(0.9251 0.033 351.5)',
      'oklch(0.8803 0.06 351.5)',
      'oklch(0.8045 0.0634 351.5)',
      'oklch(0.7288 0.0668 351.5)',
      'oklch(0.653 0.0703 351.5)',
      'oklch(0.5773 0.0737 351.5)',
      'oklch(0.5015 0.0771 351.5)',
      'oklch(0.4258 0.0806 351.5)',
      'oklch(0.35 0.084 351.5)',
    ],
  },
});

function Demo() {
  return (
    <MantineProvider theme={theme}>
      <Group>
        <Button>Primary button</Button>
        <Button color="blue">Blue button</Button>
      </Group>
    </MantineProvider>
  );
}

`;

function Demo() {
  return (
    <Group>
      <Button color="coral">Primary button</Button>
      <Button color="blue">Blue button</Button>
    </Group>
  );
}

export const primaryColor: MantineDemo = {
  type: 'code',
  component: Demo,
  centered: true,
  code,
};
