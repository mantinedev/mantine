import { Stack, Text, Tilt, Title } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

function Wrapper(props: any) {
  return (
    <Tilt radius="lg" w={320} maw="100%" {...props}>
      <Stack
        h={220}
        p="xl"
        c="white"
        justify="center"
        gap="xs"
        style={{
          borderRadius: 'var(--mantine-radius-lg)',
          backgroundImage:
            'linear-gradient(135deg, var(--mantine-color-blue-6), var(--mantine-color-cyan-6))',
        }}
      >
        <Title order={3} ff="Outfit, sans-serif">
          Tilt me
        </Title>
        <Text size="sm" lh={1.35} textWrap="balance">
          Tweak the props to see how the effect changes.
        </Text>
      </Stack>
    </Tilt>
  );
}

const code = `
import { Stack, Text, Tilt, Title } from '@mantine/core';

function Demo() {
  return (
    <Tilt radius="lg" w={320} maw="100%"{{props}}>
      <Stack
        h={220}
        p="xl"
        c="white"
        justify="center"
        gap="xs"
        style={{
          borderRadius: 'var(--mantine-radius-lg)',
          backgroundImage:
            'linear-gradient(135deg, var(--mantine-color-blue-6), var(--mantine-color-cyan-6))',
        }}
      >
        <Title order={3} ff="Outfit, sans-serif">
          Tilt me
        </Title>
        <Text size="sm" lh={1.35} textWrap="balance">
          Tweak the props to see how the effect changes.
        </Text>
      </Stack>
    </Tilt>
  );
}
`;

export const configurator: MantineDemo = {
  type: 'configurator',
  component: Wrapper,
  code,
  centered: true,
  controls: [
    { prop: 'maxRotate', type: 'number', initialValue: 15, min: 0, max: 40, libraryValue: 15 },
    {
      prop: 'perspective',
      type: 'number',
      initialValue: 1000,
      min: 200,
      max: 2000,
      step: 50,
      libraryValue: 1000,
    },
    { prop: 'withGlare', type: 'boolean', initialValue: true, libraryValue: false },
    { prop: 'resetOnLeave', type: 'boolean', initialValue: true, libraryValue: true },
    { prop: 'trackWindow', type: 'boolean', initialValue: false, libraryValue: false },
  ],
};
