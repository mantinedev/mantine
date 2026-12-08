import { Button, Progress, Stack, Timer, useTimer } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Button, Progress, Stack, Timer, useTimer } from '@mantine/core';

function Demo() {
  const controller = useTimer({ countdown: true, startMs: 30 * 1000, interval: 50 });

  return (
    <Stack>
      <Timer c="bright" controller={controller} format="ss:SSS" fz={32} fw={700} mx="auto" />
      <Progress value={controller.getProgress() * 100} transitionDuration={50} />
      <Button variant="default" mx="auto" onClick={controller.start} disabled={controller.running}>
        Start countdown
      </Button>
    </Stack>
  );
}
`;

function Demo() {
  const controller = useTimer({ countdown: true, startMs: 30 * 1000, interval: 50 });

  return (
    <Stack>
      <Timer c="bright" controller={controller} format="ss:SSS" fz={32} fw={700} mx="auto" />
      <Progress value={controller.getProgress() * 100} transitionDuration={50} />
      <Button variant="default" mx="auto" onClick={controller.start} disabled={controller.running}>
        Start countdown
      </Button>
    </Stack>
  );
}

export const progress: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};
