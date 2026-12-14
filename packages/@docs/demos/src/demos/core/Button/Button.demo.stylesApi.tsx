import { AtIcon } from '@phosphor-icons/react';
import { Button, Group } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { ButtonStylesApi } from '@docs/styles-api';

const code = `
import { Button, Group } from '@mantine/core';
import { AtIcon } from '@phosphor-icons/react';

function Demo() {
  return (
    <Group>
      <Button{{props}} leftSection={<AtIcon size={16} />}>Your email</Button>
      <Button{{props}} loading>Sending</Button>
    </Group>
  );
}
`;

function Demo(props: any) {
  return (
    <Group>
      <Button leftSection={<AtIcon size={16} />} {...props}>
        Your email
      </Button>
      <Button loading {...props}>
        Sending
      </Button>
    </Group>
  );
}

export const stylesApi: MantineDemo = {
  type: 'styles-api',
  data: ButtonStylesApi,
  component: Demo,
  code,
  centered: true,
};
