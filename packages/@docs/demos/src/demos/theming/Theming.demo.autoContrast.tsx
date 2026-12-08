import { Button, Code, Group } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Button, Code, Group } from '@mantine/core';

function Demo() {
  return (
    <>
      <Code>autoContrast: true</Code>
      <Group mt="xs" mb="lg">
        <Button color="lime.4" autoContrast>
          Lime.4 button
        </Button>
        <Button color="blue.2" autoContrast>
          Blue.2 button
        </Button>
        <Button color="orange.3" autoContrast>
          Orange.3 button
        </Button>
      </Group>

      <Code>autoContrast: false</Code>
      <Group mt="xs">
        <Button color="lime.4" autoContrast={false}>
          Lime.4 button
        </Button>
        <Button color="blue.2" autoContrast={false}>
          Blue.2 button
        </Button>
        <Button color="orange.3" autoContrast={false}>
          Orange.3 button
        </Button>
      </Group>
    </>
  );
}
`;

function Demo() {
  return (
    <>
      <Code>autoContrast: true</Code>
      <Group mt="xs" mb="lg">
        <Button color="lime.4" autoContrast>
          Lime.4 button
        </Button>
        <Button color="blue.2" autoContrast>
          Blue.2 button
        </Button>
        <Button color="orange.3" autoContrast>
          Orange.3 button
        </Button>
      </Group>

      <Code>autoContrast: false</Code>
      <Group mt="xs">
        <Button color="lime.4" autoContrast={false}>
          Lime.4 button
        </Button>
        <Button color="blue.2" autoContrast={false}>
          Blue.2 button
        </Button>
        <Button color="orange.3" autoContrast={false}>
          Orange.3 button
        </Button>
      </Group>
    </>
  );
}

export const autoContrast: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};
