import { Diff } from './Diff';

export default { title: 'Diff' };

const previousCode = `import { Button } from '@mantine/core';

function Demo() {
  return <Button color="blue">Click me</Button>;
}`;

const currentCode = `import { Button, Group } from '@mantine/core';

function Demo() {
  return (
    <Group>
      <Button color="teal">Click me</Button>
    </Group>
  );
}`;

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <Diff previousValue={previousCode} currentValue={currentCode} />
    </div>
  );
}
