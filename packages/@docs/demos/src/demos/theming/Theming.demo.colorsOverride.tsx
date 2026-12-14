import { Button, Group } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Group, Button, MantineProvider, createTheme } from '@mantine/core';

const theme = createTheme({
  colors: {
    'ocean-blue': [
      'oklch(0.96 0.019 257.47)',
      'oklch(0.8969 0.0502 258.8)',
      'oklch(0.8339 0.0826 260.13)',
      'oklch(0.7708 0.1166 261.47)',
      'oklch(0.7077 0.1521 262.8)',
      'oklch(0.6447 0.1892 264.13)',
      'oklch(0.5816 0.228 265.47)',
      'oklch(0.5011 0.1748 266.8)',
      'oklch(0.4205 0.1216 268.13)',
      'oklch(0.34 0.0684 269.47)',
    ],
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
        <Button color="ocean-blue">Ocean blue button</Button>
        <Button color="coral" variant="filled">
          Coral button
        </Button>
      </Group>
    </MantineProvider>
  );
}
`;

function Demo() {
  return (
    <Group>
      <Button color="ocean-blue">Ocean blue button</Button>
      <Button color="coral" variant="filled">
        Coral button
      </Button>
    </Group>
  );
}

export const colorsOverride: MantineDemo = {
  type: 'code',
  component: Demo,
  centered: true,
  code,
};
