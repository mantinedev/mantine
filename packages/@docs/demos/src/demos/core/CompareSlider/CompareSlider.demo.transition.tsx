import { useState } from 'react';
import { Box, Button, CompareSlider, Stack } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { useState } from 'react';
import { Box, Button, CompareSlider, Stack } from '@mantine/core';

function Demo() {
  const [position, setPosition] = useState(25);

  return (
    <Stack align="center">
      <CompareSlider
        aria-label="Compare colors"
        w={{ base: 300, sm: 500 }}
        h={160}
        transition={400}
        position={position}
        onPositionChange={setPosition}
        before={<Box h="100%" bg="indigo.7" />}
        after={<Box h="100%" bg="teal.5" />}
      />
      <Button onClick={() => setPosition(position < 50 ? 75 : 25)}>Move divider</Button>
    </Stack>
  );
}
`;

function Demo() {
  const [position, setPosition] = useState(25);

  return (
    <Stack align="center">
      <CompareSlider
        aria-label="Compare colors"
        w={{ base: 300, sm: 500 }}
        h={160}
        transition={400}
        position={position}
        onPositionChange={setPosition}
        before={<Box h="100%" bg="indigo.7" />}
        after={<Box h="100%" bg="teal.5" />}
      />
      <Button onClick={() => setPosition(position < 50 ? 75 : 25)}>Move divider</Button>
    </Stack>
  );
}

export const transition: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};
