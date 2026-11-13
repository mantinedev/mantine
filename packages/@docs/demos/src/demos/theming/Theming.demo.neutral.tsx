import { Button, Group } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Button, Group } from '@mantine/core';

function Demo() {
  return (
    <Group>
      <Button color="neutral" variant="filled">Filled</Button>
      <Button color="neutral" variant="light">Light</Button>
      <Button color="neutral" variant="outline">Outline</Button>
      <Button color="neutral" variant="subtle">Subtle</Button>
      <Button color="neutral" variant="transparent">Transparent</Button>
      <Button color="neutral" variant="white">White</Button>
    </Group>
  );
}
`;

function Demo() {
  return (
    <Group>
      <Button color="neutral" variant="filled">
        Filled
      </Button>
      <Button color="neutral" variant="light">
        Light
      </Button>
      <Button color="neutral" variant="outline">
        Outline
      </Button>
      <Button color="neutral" variant="subtle">
        Subtle
      </Button>
      <Button color="neutral" variant="transparent">
        Transparent
      </Button>
      <Button color="neutral" variant="white">
        White
      </Button>
    </Group>
  );
}

export const neutral: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};
