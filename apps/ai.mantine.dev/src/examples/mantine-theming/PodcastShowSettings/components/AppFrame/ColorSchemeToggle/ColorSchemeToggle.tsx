'use client';

import { IconMoon, IconSun } from '@tabler/icons-react';
import { ActionIcon, Tooltip, useComputedColorScheme, useMantineColorScheme } from '@mantine/core';
import { useHotkeys } from '@mantine/hooks';
import classes from './ColorSchemeToggle.module.css';

export function ColorSchemeToggle() {
  const { setColorScheme } = useMantineColorScheme();
  const computed = useComputedColorScheme('dark', { getInitialValueInEffect: true });
  const toggle = () => setColorScheme(computed === 'dark' ? 'light' : 'dark');

  useHotkeys([['mod+J', toggle]]);

  return (
    <Tooltip label="Toggle color scheme (⌘J / Ctrl+J)">
      <ActionIcon
        variant="default"
        size="input-sm"
        onClick={toggle}
        aria-label="Toggle color scheme"
      >
        <IconSun size={18} className={classes.sun} />
        <IconMoon size={18} className={classes.moon} />
      </ActionIcon>
    </Tooltip>
  );
}
