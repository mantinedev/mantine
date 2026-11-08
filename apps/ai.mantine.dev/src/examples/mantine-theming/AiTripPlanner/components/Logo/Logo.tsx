import { IconCompass } from '@tabler/icons-react';
import { Group, Text, ThemeIcon } from '@mantine/core';
import classes from './Logo.module.css';

export function Logo({ withName = true }: { withName?: boolean }) {
  return (
    <Group gap="xs" wrap="nowrap">
      <ThemeIcon size="lg" radius="xl" aria-hidden>
        <IconCompass size={20} />
      </ThemeIcon>
      {withName && <Text className={classes.name}>Atlas</Text>}
    </Group>
  );
}
