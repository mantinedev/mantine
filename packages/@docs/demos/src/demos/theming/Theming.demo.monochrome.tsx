import { Button, Group } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Button, Group } from '@mantine/core';

function Demo() {
  return (
    <Group>
      <Button color="monochrome" variant="filled">Filled</Button>
      <Button color="monochrome" variant="light">Light</Button>
      <Button color="monochrome" variant="outline">Outline</Button>
      <Button color="monochrome" variant="subtle">Subtle</Button>
      <Button color="monochrome" variant="transparent">Transparent</Button>
      <Button color="monochrome" variant="white">White</Button>
    </Group>
  );
}
`;

function Demo() {
  return (
    <Group>
      <Button color="monochrome" variant="filled">
        Filled
      </Button>
      <Button color="monochrome" variant="light">
        Light
      </Button>
      <Button color="monochrome" variant="outline">
        Outline
      </Button>
      <Button color="monochrome" variant="subtle">
        Subtle
      </Button>
      <Button color="monochrome" variant="transparent">
        Transparent
      </Button>
      <Button color="monochrome" variant="white">
        White
      </Button>
    </Group>
  );
}

export const monochrome: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};
