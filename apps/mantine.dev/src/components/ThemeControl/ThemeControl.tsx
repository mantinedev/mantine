import Link from 'next/link';
import { ArrowCounterClockwiseIcon, ArrowUpRightIcon, PaletteIcon } from '@phosphor-icons/react';
import { Button, Divider, Drawer, Popover, Stack, useMatches } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { HeaderControl } from '@mantinex/mantine-header';
import { CopyThemePromptButton } from './CopyThemePromptButton';
import { useThemeSettings } from './theme-settings';
import { ThemeSettingsFields } from './ThemeSettingsFields';

const ICON_SIZE = 18;

function ThemeControlContent({ close }: { close: () => void }) {
  const { reset } = useThemeSettings();
  return (
    <Stack gap="md">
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
  );
}

function ThemeControlOverlay({ mobile }: { mobile: boolean }) {
  const [opened, { toggle, close }] = useDisclosure(false);
  const control = (
    <HeaderControl tooltip="Theme settings" aria-label="Open theme settings" onClick={toggle}>
      <PaletteIcon size={22} />
    </HeaderControl>
  );

  if (mobile) {
    return (
      <>
        {control}
        <Drawer
          opened={opened}
          onClose={close}
          fullScreen
          title="Theme settings"
          closeButtonProps={{ 'aria-label': 'Close theme settings' }}
        >
          <ThemeControlContent close={close} />
        </Drawer>
      </>
    );
  }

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
    >
      <Popover.Target>{control}</Popover.Target>
      <Popover.Dropdown>
        <ThemeControlContent close={close} />
      </Popover.Dropdown>
    </Popover>
  );
}

export function ThemeControl() {
  const mobile = useMatches({ base: true, sm: false });
  return <ThemeControlOverlay key={mobile ? 'drawer' : 'popover'} mobile={mobile} />;
}
