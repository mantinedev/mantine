import { Group, Text } from '@mantine/core';
import classes from './PipLogo.module.css';

export function PipMark({ size, className }: { size: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-hidden
      className={className ?? classes.mark}
    >
      <circle cx="32" cy="32" r="30" fill="var(--mantine-color-brand-6)" />
      <circle cx="24" cy="28" r="5" fill="#2a211c" />
      <circle cx="40" cy="28" r="5" fill="#2a211c" />
      <circle cx="25.5" cy="26.5" r="1.6" fill="#fff" />
      <circle cx="41.5" cy="26.5" r="1.6" fill="#fff" />
      <path d="M26 39 L32 46 L38 39 Z" fill="#ffd27a" />
    </svg>
  );
}

export function PipLogo() {
  return (
    <Group gap={8} wrap="nowrap" aria-label="Pip">
      <PipMark size={36} />
      <Text className={classes.word} visibleFrom="xs" aria-hidden>
        Pip
      </Text>
    </Group>
  );
}
