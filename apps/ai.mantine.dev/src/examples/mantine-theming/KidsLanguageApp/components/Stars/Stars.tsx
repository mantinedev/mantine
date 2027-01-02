import { IconStarFilled } from '@tabler/icons-react';
import { Group } from '@mantine/core';
import classes from './Stars.module.css';

interface StarsProps {
  value: number;
  size: number;
  className?: string;
}

export function Stars({ value, size, className }: StarsProps) {
  return (
    <Group
      gap={2}
      wrap="nowrap"
      className={className}
      role="img"
      aria-label={`${value} of 3 stars`}
    >
      {[0, 1, 2].map((index) => (
        <IconStarFilled
          key={index}
          size={size}
          className={classes.star}
          data-earned={index < value || undefined}
          aria-hidden
        />
      ))}
    </Group>
  );
}
