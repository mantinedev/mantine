import { useState } from 'react';
import { Button, Group, Stack, Text } from '@mantine/core';
import { QuarterPickerInput, useQuarterPickerInput } from '@mantine/dates';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { useState } from 'react';
import { Button, Group, Stack, Text } from '@mantine/core';
import { QuarterPickerInput, useQuarterPickerInput } from '@mantine/dates';

function Demo() {
  const [value, setValue] = useState<string | null>('2024-04-01');
  const controller = useQuarterPickerInput();

  return (
    <Stack>
      <Group gap="xs">
        <Button
          variant="default"
          size="compact-sm"
          onClick={() => {
            controller.openDropdown();
            controller.setLevel('decade');
          }}
        >
          Pick year
        </Button>
        <Button
          variant="default"
          size="compact-sm"
          onClick={() => {
            controller.openDropdown();
            controller.next();
          }}
        >
          Next year
        </Button>
        <Button
          variant="default"
          size="compact-sm"
          onClick={() => {
            controller.openDropdown();
            controller.setDate(new Date());
          }}
        >
          Today
        </Button>
      </Group>

      <QuarterPickerInput
        label="Pick quarter"
        placeholder="Pick quarter"
        value={value}
        onChange={setValue}
        controller={controller}
      />

      <Text size="sm" c="dimmed">
        Dropdown {controller.isDropdownOpened() ? 'opened' : 'closed'}, displayed{' '}
        {controller.getDisplayedLevel()}: {controller.getDisplayedDate() ?? 'none'}
      </Text>
    </Stack>
  );
}
`;

function Demo() {
  const [value, setValue] = useState<string | null>('2024-04-01');
  const controller = useQuarterPickerInput();

  return (
    <Stack>
      <Group gap="xs">
        <Button
          variant="default"
          size="compact-sm"
          onClick={() => {
            controller.openDropdown();
            controller.setLevel('decade');
          }}
        >
          Pick year
        </Button>
        <Button
          variant="default"
          size="compact-sm"
          onClick={() => {
            controller.openDropdown();
            controller.next();
          }}
        >
          Next year
        </Button>
        <Button
          variant="default"
          size="compact-sm"
          onClick={() => {
            controller.openDropdown();
            controller.setDate(new Date());
          }}
        >
          Today
        </Button>
      </Group>

      <QuarterPickerInput
        label="Pick quarter"
        placeholder="Pick quarter"
        value={value}
        onChange={setValue}
        controller={controller}
      />

      <Text size="sm" c="dimmed">
        Dropdown {controller.isDropdownOpened() ? 'opened' : 'closed'}, displayed{' '}
        {controller.getDisplayedLevel()}: {controller.getDisplayedDate() ?? 'none'}
      </Text>
    </Stack>
  );
}

export const controller: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  maxWidth: 400,
  centered: true,
};
