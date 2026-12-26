import { Stack, Text, Tilt, Title } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Stack, Text, Tilt, Title } from '@mantine/core';

function Demo() {
  // trackWindow makes the element follow the cursor anywhere on the page,
  // not only while it is hovered
  return (
    <Tilt trackWindow maxRotate={12} radius="lg">
      <Stack
        w={220}
        h={220}
        p="md"
        c="white"
        ta="center"
        justify="center"
        gap="xs"
        style={{
          borderRadius: 'var(--mantine-radius-lg)',
          backgroundImage: 'radial-gradient(circle at 30% 30%, #4dabf7, #1971c2)',
        }}
      >
        <Title order={3} ff="Outfit, sans-serif">
          Move your cursor
        </Title>
        <Text size="sm" lh={1.35}>
          anywhere on the page
        </Text>
      </Stack>
    </Tilt>
  );
}
`;

function Demo() {
  return (
    <Tilt trackWindow maxRotate={12} radius="lg">
      <Stack
        w={220}
        h={220}
        p="md"
        c="white"
        ta="center"
        justify="center"
        gap="xs"
        style={{
          borderRadius: 'var(--mantine-radius-lg)',
          backgroundImage: 'radial-gradient(circle at 30% 30%, #4dabf7, #1971c2)',
        }}
      >
        <Title order={3} ff="Outfit, sans-serif">
          Move your cursor
        </Title>
        <Text size="sm" lh={1.35}>
          anywhere on the page
        </Text>
      </Stack>
    </Tilt>
  );
}

export const trackWindow: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
};
