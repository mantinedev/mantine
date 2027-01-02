import { useState } from 'react';
import { Text } from '@mantine/core';
import { getEndOfWeek, WeekPickerInput } from '@mantine/dates';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { useState } from 'react';
import { Text } from '@mantine/core';
import { getEndOfWeek, WeekPickerInput } from '@mantine/dates';

function Demo() {
  const [value, setValue] = useState<string | null>('2026-05-11');
  return (
    <>
      <WeekPickerInput label="Pick week" value={value} onChange={setValue} />
      {value && (
        <Text size="sm" mt="xs">
          First day: {value}, last day: {String(getEndOfWeek(value))}
        </Text>
      )}
    </>
  );
}
`;

function Demo() {
  const [value, setValue] = useState<string | null>('2026-05-11');
  return (
    <>
      <WeekPickerInput label="Pick week" value={value} onChange={setValue} />
      {value && (
        <Text size="sm" mt="xs">
          First day: {value}, last day: {String(getEndOfWeek(value))}
        </Text>
      )}
    </>
  );
}

export const weekValue: MantineDemo = {
  type: 'code',
  centered: true,
  maxWidth: 400,
  component: Demo,
  code,
};
