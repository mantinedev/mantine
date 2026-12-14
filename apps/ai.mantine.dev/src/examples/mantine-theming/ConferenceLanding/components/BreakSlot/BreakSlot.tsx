import {
  IconBolt,
  IconConfetti,
  IconCoffee,
  IconDoorEnter,
  IconToolsKitchen2,
} from '@tabler/icons-react';
import { Text, ThemeIcon } from '@mantine/core';
import type { BreakKind } from '../../data/schedule';
import classes from './BreakSlot.module.css';

const ICONS: Record<BreakKind, { icon: typeof IconCoffee; color: string }> = {
  doors: { icon: IconDoorEnter, color: 'teal' },
  coffee: { icon: IconCoffee, color: 'orange' },
  lunch: { icon: IconToolsKitchen2, color: 'green' },
  lightning: { icon: IconBolt, color: 'grape' },
  party: { icon: IconConfetti, color: 'pink' },
};

interface BreakSlotProps {
  type: BreakKind;
  title: string;
  description: string;
  place: string;
}

export function BreakSlot({ type, title, description, place }: BreakSlotProps) {
  const { icon: Icon, color } = ICONS[type];
  return (
    <div className={classes.root} data-type={type}>
      <ThemeIcon variant="default" size="lg" aria-hidden>
        <Icon size={18} stroke={1.8} color={`var(--mantine-color-${color}-text)`} />
      </ThemeIcon>
      <div className={classes.text}>
        <Text className={classes.title}>{title}</Text>
        <Text size="sm">
          {description}
          <span className={classes.placeInline}> {place}.</span>
        </Text>
      </div>
      <span className={classes.place}>{place}</span>
    </div>
  );
}
