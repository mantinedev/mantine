import { useState } from 'react';
import { Button, Group, RollingNumber, Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { useState } from 'react';
import { Button, Group, RollingNumber, Stack, Text } from '@mantine/core';

function Demo() {
  const [value, setValue] = useState(500);

  return (
    <Stack>
      <div>
        <Text size="sm">200ms</Text>
        <RollingNumber c="bright" value={value} animationDuration={200} fz="28px" />
      </div>
      <div>
        <Text size="sm">600ms (default)</Text>
        <RollingNumber c="bright" value={value} animationDuration={600} fz="28px" />
      </div>
      <div>
        <Text size="sm">1200ms</Text>
        <RollingNumber c="bright" value={value} animationDuration={1200} fz="28px" />
      </div>
      <Group>
        <Button variant="default" onClick={() => setValue(Math.floor(Math.random() * 1000))}>
          Random
        </Button>
      </Group>
    </Stack>
  );
}
`;

function Demo() {
  const [value, setValue] = useState(500);

  return (
    <Stack>
      <div>
        <Text size="sm">200ms</Text>
        <RollingNumber c="bright" value={value} animationDuration={200} fz="28px" />
      </div>
      <div>
        <Text size="sm">600ms (default)</Text>
        <RollingNumber c="bright" value={value} animationDuration={600} fz="28px" />
      </div>
      <div>
        <Text size="sm">1200ms</Text>
        <RollingNumber c="bright" value={value} animationDuration={1200} fz="28px" />
      </div>
      <Group>
        <Button variant="default" onClick={() => setValue(Math.floor(Math.random() * 1000))}>
          Random
        </Button>
      </Group>
    </Stack>
  );
}

export const duration: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};
