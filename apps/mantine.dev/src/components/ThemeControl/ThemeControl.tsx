import Link from 'next/link';
import {
  ArrowCounterClockwiseIcon,
  ArrowUpRightIcon,
  CheckIcon,
  CircleHalfIcon,
  FireIcon,
  MoonIcon,
  PaletteIcon,
  RobotIcon,
  SnowflakeIcon,
  SunIcon,
} from '@phosphor-icons/react';
import {
  Button,
  CloseButton,
  Collapse,
  ColorSwatch,
  CopyButton,
  Divider,
  getContrastColor,
  Group,
  Popover,
  SegmentedControl,
  Slider,
  Stack,
  Switch,
  Text,
  useComputedColorScheme,
  useMantineColorScheme,
  useMantineTheme,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { HeaderControl } from '@mantinex/mantine-header';
import { getThemeColorsPrompt } from './get-theme-colors-prompt';
import { NeutralTint, PRIMARY_COLOR_OPTIONS, useThemeSettings } from './theme-settings';
import classes from './ThemeControl.module.css';

interface SettingRowProps {
  label: string;
  children: React.ReactNode;
}

function SettingRow({ label, children }: SettingRowProps) {
  return (
    <div>
      <Text size="sm" className={classes.label}>
        {label}
      </Text>
      {children}
    </div>
  );
}

interface SegmentLabelProps {
  icon: React.ReactNode;
  children: React.ReactNode;
}

function SegmentLabel({ icon, children }: SegmentLabelProps) {
  return (
    <span className={classes.segmentLabel}>
      {icon}
      <span>{children}</span>
    </span>
  );
}

const ICON_SIZE = 18;

export function ThemeControl() {
  const theme = useMantineTheme();
  const [opened, { toggle, close }] = useDisclosure(false);
  const { setColorScheme } = useMantineColorScheme();
  const colorScheme = useComputedColorScheme('light', { getInitialValueInEffect: true });
  const { settings, setPrimaryColor, setNeutralTint, setMixWithPrimary, setMixStrength, reset } =
    useThemeSettings();

  const swatches = PRIMARY_COLOR_OPTIONS.map((color) => {
    const selected = settings.primaryColor === color;
    return (
      <ColorSwatch
        key={color}
        component="button"
        type="button"
        color={theme.colors[color][6]}
        radius="md"
        className={classes.swatch}
        style={{ color: getContrastColor({ color: `${color}.6`, theme, autoContrast: true }) }}
        onClick={() => setPrimaryColor(color)}
        aria-label={`${color} primary color`}
        aria-pressed={selected}
      >
        {selected && <CheckIcon size={12} weight="bold" className={classes.swatchCheck} />}
      </ColorSwatch>
    );
  });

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

          <SettingRow label="Color scheme">
            <SegmentedControl
              fullWidth
              size="sm"
              value={colorScheme}
              onChange={(value) => setColorScheme(value as 'light' | 'dark')}
              data={[
                {
                  value: 'light',
                  label: <SegmentLabel icon={<SunIcon size={ICON_SIZE} />}>Light</SegmentLabel>,
                },
                {
                  value: 'dark',
                  label: <SegmentLabel icon={<MoonIcon size={ICON_SIZE} />}>Dark</SegmentLabel>,
                },
              ]}
            />
          </SettingRow>

          <SettingRow label="Neutral shades tint">
            <SegmentedControl
              fullWidth
              size="sm"
              value={settings.neutralTint}
              onChange={(value) => setNeutralTint(value as NeutralTint)}
              data={[
                {
                  value: 'default',
                  label: (
                    <SegmentLabel icon={<CircleHalfIcon size={ICON_SIZE} />}>Default</SegmentLabel>
                  ),
                },
                {
                  value: 'warm',
                  label: <SegmentLabel icon={<FireIcon size={ICON_SIZE} />}>Warm</SegmentLabel>,
                },
                {
                  value: 'cold',
                  label: (
                    <SegmentLabel icon={<SnowflakeIcon size={ICON_SIZE} />}>Cold</SegmentLabel>
                  ),
                },
              ]}
            />
          </SettingRow>

          <Stack gap={0}>
            <SettingRow label="Primary color">
              <div className={classes.swatches}>{swatches}</div>
            </SettingRow>

            <Collapse expanded={settings.primaryColor !== 'neutral'}>
              <Stack gap={6} pt="md">
                <Group justify="space-between" wrap="nowrap">
                  <Switch
                    size="sm"
                    label="Mix with primary color"
                    checked={settings.mixWithPrimary}
                    onChange={(event) => setMixWithPrimary(event.currentTarget.checked)}
                  />
                  <Text size="sm" c={settings.mixWithPrimary ? undefined : 'dimmed'}>
                    {settings.mixStrength}%
                  </Text>
                </Group>
                <Slider
                  min={2}
                  max={20}
                  step={1}
                  value={settings.mixStrength}
                  onChange={setMixStrength}
                  label={(value) => `${value}%`}
                  thumbLabel="Primary color mix amount"
                  thumbValueText={(value) => `${value}%`}
                  disabled={!settings.mixWithPrimary}
                />
              </Stack>
            </Collapse>
          </Stack>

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

            <CopyButton value={getThemeColorsPrompt(theme, colorScheme)}>
              {({ copied, copy }) => (
                <Button
                  variant="default"
                  size="sm"
                  justify="space-between"
                  rightSection={<RobotIcon size={ICON_SIZE} />}
                  onClick={copy}
                >
                  {copied ? 'Promopt copied' : 'Copy prompt to apply colors'}
                </Button>
              )}
            </CopyButton>
          </Stack>
        </Stack>
      </Popover.Dropdown>
    </Popover>
  );
}
