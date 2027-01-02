import { Button, Group } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Button, Group } from '@mantine/core';

function Demo() {
  return (
    <Group>
      <Button color="#C3FF36">Automatic contrast</Button>
      <Button color="#C3FF36" c="#503080">Custom text color</Button>
    </Group>
  );
}
`;

function Demo() {
  return (
    <Group>
      <Button color="#C3FF36">Automatic contrast</Button>
      <Button color="#C3FF36" c="#503080">
        Custom text color
      </Button>
    </Group>
  );
}

export const colorAndCProps: MantineDemo = {
  type: 'code',
  component: Demo,
  centered: true,
  code,
};
