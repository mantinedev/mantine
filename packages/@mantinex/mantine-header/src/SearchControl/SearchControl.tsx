import { MagnifyingGlassIcon } from '@phosphor-icons/react';
import cx from 'clsx';
import { BoxProps, ElementProps, Group, Kbd, rem, Text, UnstyledButton } from '@mantine/core';
import { useOs } from '@mantine/hooks';
import classes from './SearchControl.module.css';

interface SearchControlProps extends BoxProps, ElementProps<'button'> {}

export function SearchControl({ className, ...others }: SearchControlProps) {
  const os = useOs();

  return (
    <UnstyledButton {...others} className={cx(classes.root, className)}>
      <Group gap="xs">
        <MagnifyingGlassIcon style={{ width: rem(15), height: rem(15) }} />
        <Text fz="sm" c="dimmed" pr={80}>
          Search
        </Text>
        <Group component="span" dir="ltr" gap={4} align="center" wrap="nowrap">
          <Kbd lh="normal">{os === 'macos' || os === 'ios' ? '⌘' : 'Ctrl'}</Kbd>
          <span>+</span>
          <Kbd lh="normal">K</Kbd>
        </Group>
      </Group>
    </UnstyledButton>
  );
}
