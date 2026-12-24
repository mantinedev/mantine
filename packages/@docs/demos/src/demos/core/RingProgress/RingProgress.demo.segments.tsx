import { RingProgress, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { RingProgress, Text } from '@mantine/core';

function Demo() {
  return (
    <RingProgress
      aria-label="Daily goal: 8 of 15 minutes"
      segments={15}
      sections={[{ value: (8 / 15) * 100, color: 'orange' }]}
      label={
        <Text fz={28} fw={700} ta="center">
          8
        </Text>
      }
    />
  );
}
`;

function Demo() {
  return (
    <RingProgress
      aria-label="Daily goal: 8 of 15 minutes"
      segments={15}
      sections={[{ value: (8 / 15) * 100, color: 'orange' }]}
      label={
        <Text fz={28} fw={700} ta="center">
          8
        </Text>
      }
    />
  );
}

export const segments: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
};
