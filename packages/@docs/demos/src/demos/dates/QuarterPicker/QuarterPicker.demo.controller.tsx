import { useState } from 'react';
import { Button, Group, Stack } from '@mantine/core';
import { QuarterPicker, useCalendar } from '@mantine/dates';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { useState } from 'react';
import { Button, Group, Stack } from '@mantine/core';
import { QuarterPicker, useCalendar } from '@mantine/dates';

function Demo() {
  const [value, setValue] = useState<string | null>(null);
  const controller = useCalendar({ defaultDate: '2024-06-01', defaultLevel: 'year' });

  return (
    <Stack align="center">
      <Group gap="xs" justify="center">
        <Button variant="default" onClick={controller.previous}>
          Previous
        </Button>
        <Button variant="default" onClick={controller.next}>
          Next
        </Button>
        <Button
          variant="default"
          onClick={() => {
            controller.setDate(new Date());
            controller.setLevel('year');
          }}
        >
          Today
        </Button>
      </Group>

      <QuarterPicker value={value} onChange={setValue} controller={controller} />
    </Stack>
  );
}
`;

function Demo() {
  const [value, setValue] = useState<string | null>(null);
  const controller = useCalendar({ defaultDate: '2024-06-01', defaultLevel: 'year' });

  return (
    <Stack align="center">
      <Group gap="xs" justify="center">
        <Button variant="default" onClick={controller.previous}>
          Previous
        </Button>
        <Button variant="default" onClick={controller.next}>
          Next
        </Button>
        <Button
          variant="default"
          onClick={() => {
            controller.setDate(new Date());
            controller.setLevel('year');
          }}
        >
          Today
        </Button>
      </Group>

      <QuarterPicker value={value} onChange={setValue} controller={controller} />
    </Stack>
  );
}

export const controller: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
};
