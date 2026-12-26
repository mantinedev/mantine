import { Stack, Text, Tilt, Title } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Stack, Text, Tilt, Title } from '@mantine/core';

function Demo() {
  return (
    <Tilt radius="lg" w={320} maw="100%">
      <Stack
        h={220}
        p="xl"
        c="white"
        justify="center"
        gap="xs"
        style={{
          borderRadius: 'var(--mantine-radius-lg)',
          backgroundImage:
            'linear-gradient(135deg, var(--mantine-color-indigo-6), var(--mantine-color-grape-6))',
        }}
      >
        <Title order={3} ff="Outfit, sans-serif">
          Hover to tilt
        </Title>
        <Text size="sm" lh={1.35} textWrap="balance">
          The card reacts to your cursor and returns to its resting position on leave.
        </Text>
      </Stack>
    </Tilt>
  );
}
`;

function Demo() {
  return (
    <Tilt radius="lg" w={320} maw="100%">
      <Stack
        h={220}
        p="xl"
        c="white"
        justify="center"
        gap="xs"
        style={{
          borderRadius: 'var(--mantine-radius-lg)',
          backgroundImage:
            'linear-gradient(135deg, var(--mantine-color-indigo-6), var(--mantine-color-grape-6))',
        }}
      >
        <Title order={3} ff="Outfit, sans-serif">
          Hover to tilt
        </Title>
        <Text size="sm" lh={1.35} textWrap="balance">
          The card reacts to your cursor and returns to its resting position on leave.
        </Text>
      </Stack>
    </Tilt>
  );
}

export const usage: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
};
