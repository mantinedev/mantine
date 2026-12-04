import { Button, Group } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { MantineProvider, createTheme, Group, Button } from '@mantine/core';

const theme = createTheme({
  colors: {
    coffee: [
      'oklch(0.97 0.017 55.64)',
      'oklch(0.9055 0.022 55.64)',
      'oklch(0.841 0.027 55.64)',
      'oklch(0.7765 0.0319 55.64)',
      'oklch(0.712 0.0369 55.64)',
      'oklch(0.6475 0.0419 55.64)',
      'oklch(0.5829 0.0468 55.64)',
      'oklch(0.5184 0.0518 55.64)',
      'oklch(0.4539 0.0568 55.64)',
      'oklch(0.28 0.0312 55.64)',
    ],
  }
});

function Demo() {
  return (
    <MantineProvider theme={theme}>
      <Group>
        <Button color="coffee">Filled</Button>
        <Button color="coffee" variant="outline">
          Outline
        </Button>
        <Button color="coffee" variant="light">
          Light
        </Button>
      </Group>
    </MantineProvider>
  );
}
`;

function Demo() {
  return (
    <Group>
      <Button color="coffee">Filled</Button>
      <Button color="coffee" variant="outline">
        Outline
      </Button>
      <Button color="coffee" variant="light">
        Light
      </Button>
    </Group>
  );
}

export const oklch: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
};
