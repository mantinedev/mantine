import { IconCoffee } from '@tabler/icons-react';
import { Group, Text, ThemeIcon } from '@mantine/core';
import classes from './Logo.module.css';

export function Logo() {
  return (
    <Group gap="xs" wrap="nowrap">
      <ThemeIcon size="md" aria-hidden>
        <IconCoffee size={16} />
      </ThemeIcon>
      <Text className={classes.name}>Grindstone</Text>
    </Group>
  );
}
