import { Button, SimpleGrid, Stack, Text, Timer, useTimer } from '@mantine/core';
import { useCountdown } from '@mantine/hooks';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Button, SimpleGrid, Stack, Text, Timer, useTimer } from '@mantine/core';
import { useCountdown } from '@mantine/hooks';

function Demo() {
  const duration = 90_000;
  const controller = useTimer({ countdown: true, startMs: duration, autoStart: true });
  const countdown = useCountdown({ countStart: duration, autoStart: true });

  const restart = () => {
    controller.restart();
    countdown.reset();
    countdown.start();
  };

  return (
    <Stack align="center">
      <SimpleGrid cols={2} spacing="xl">
        <Stack align="center" gap={4}>
          <Text size="sm" c="dimmed">Timer</Text>
          <Timer controller={controller} format="mm:ss" c="bright" />
        </Stack>
        <Stack align="center" gap={4}>
          <Text size="sm" c="dimmed">useCountdown</Text>
          <Text size="xl" fw={700} lh={1} c="bright">
            {countdown.formatted.minutes}m {countdown.formatted.seconds}s
          </Text>
        </Stack>
      </SimpleGrid>
      <Button variant="default" onClick={restart}>Restart both</Button>
    </Stack>
  );
}
`;

function Demo() {
  const duration = 90_000;
  const controller = useTimer({ countdown: true, startMs: duration, autoStart: true });
  const countdown = useCountdown({ countStart: duration, autoStart: true });

  const restart = () => {
    controller.restart();
    countdown.reset();
    countdown.start();
  };

  return (
    <Stack align="center">
      <SimpleGrid cols={2} spacing="xl">
        <Stack align="center" gap={4}>
          <Text size="sm" c="dimmed">
            Timer
          </Text>
          <Timer controller={controller} format="mm:ss" c="bright" />
        </Stack>
        <Stack align="center" gap={4}>
          <Text size="sm" c="dimmed">
            useCountdown
          </Text>
          <Text size="xl" fw={700} lh={1} c="bright">
            {countdown.formatted.minutes}m {countdown.formatted.seconds}s
          </Text>
        </Stack>
      </SimpleGrid>
      <Button variant="default" onClick={restart}>
        Restart both
      </Button>
    </Stack>
  );
}

export const comparison: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
};
