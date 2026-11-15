import Link from 'next/link';
import { ArrowCounterClockwiseIcon, ArrowUpRightIcon, PaletteIcon } from '@phosphor-icons/react';
import { Button, CloseButton, Divider, Group, Popover, Stack, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { HeaderControl } from '@mantinex/mantine-header';
import { CopyThemePromptButton } from './CopyThemePromptButton';
import { useThemeSettings } from './theme-settings';
import { ThemeSettingsFields } from './ThemeSettingsFields';
import classes from './ThemeControl.module.css';

const ICON_SIZE = 18;

export function ThemeControl() {
  const [opened, { toggle, close }] = useDisclosure(false);
  const { reset } = useThemeSettings();

  return (
    <Popover
      opened={opened}
      onChange={(value) => !value && close()}
      width={320}
      position="bottom-end"
      floatingStrategy="fixed"
      shadow="md"
      radius="md"
      transitionProps={{ transition: 'pop-top-right', duration: 100 }}
      classNames={{ dropdown: classes.dropdown }}
    >
      <Popover.Target>
        <HeaderControl tooltip="Theme settings" aria-label="Open theme settings" onClick={toggle}>
          <PaletteIcon size={22} />
        </HeaderControl>
      </Popover.Target>

      <Popover.Dropdown>
        <Stack gap="md">
          <Group justify="space-between" className={classes.mobileHeader}>
            <Text fw={600}>Theme settings</Text>
            <CloseButton onClick={close} aria-label="Close theme settings" />
          </Group>

          <ThemeSettingsFields />

          <Divider />

          <Stack gap="xs">
            <Button
              variant="default"
              size="sm"
              justify="space-between"
              rightSection={<ArrowCounterClockwiseIcon size={ICON_SIZE} />}
              onClick={reset}
            >
              Reset to defaults
            </Button>

            <Button
              component={Link}
              href="/theming/colors/#neutral-shades-tint"
              variant="default"
              size="sm"
              justify="space-between"
              rightSection={<ArrowUpRightIcon size={ICON_SIZE} />}
              onClick={close}
            >
              Mix colors in your app
            </Button>

            <CopyThemePromptButton justify="space-between" />
          </Stack>
        </Stack>
      </Popover.Dropdown>
    </Popover>
  );
}
