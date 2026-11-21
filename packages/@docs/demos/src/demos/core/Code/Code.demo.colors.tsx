import { Code, Group } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Code, Group } from '@mantine/core';

function Demo() {
  return (
    <Group justify="center">
      <span>
        <Code color="blue.9" c="white">
          React.createElement()
        </Code>
      </span>
      <span>
        <Code color="var(--mantine-color-blue-light)">React.createElement()</Code>
      </span>
    </Group>
  );
}
`;

function Demo() {
  return (
    <Group justify="center">
      <span>
        <Code color="blue.9" c="white">
          React.createElement()
        </Code>
      </span>
      <span>
        <Code color="var(--mantine-color-blue-light)">React.createElement()</Code>
      </span>
    </Group>
  );
}

export const colors: MantineDemo = {
  type: 'code',
  code,
  component: Demo,
};
