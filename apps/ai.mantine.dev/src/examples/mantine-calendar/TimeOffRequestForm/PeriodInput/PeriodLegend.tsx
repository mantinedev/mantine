import { Group, Text } from '@mantine/core';
import classes from './PeriodInput.module.css';

const ITEMS = [
  { swatch: 'away', label: 'Teammates away' },
  { swatch: 'non-working', label: 'Weekend or holiday' },
  { swatch: 'quarter-close', label: 'Quarter close' },
  { swatch: 'approved', label: 'Your request: approved' },
  { swatch: 'pending', label: 'pending' },
  { swatch: 'rejected', label: 'rejected' },
];

export function PeriodLegend() {
  return (
    <Group gap="md" className={classes.legend} aria-hidden>
      {ITEMS.map((item) => (
        <Group key={item.swatch} gap={6} wrap="nowrap">
          <span className={classes.swatch} data-swatch={item.swatch} />
          <Text size="xs">{item.label}</Text>
        </Group>
      ))}
    </Group>
  );
}
