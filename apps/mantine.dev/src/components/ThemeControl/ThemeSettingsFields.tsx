import { useState } from 'react';
import {
  CheckIcon,
  CircleHalfIcon,
  FireIcon,
  MoonIcon,
  SnowflakeIcon,
  SunIcon,
} from '@phosphor-icons/react';
import {
  Collapse,
  ColorSwatch,
  getContrastColor,
  Group,
  InlineStyles,
  SegmentedControl,
  Slider,
  Stack,
  Switch,
  Text,
  useComputedColorScheme,
  useMantineColorScheme,
  useMantineTheme,
} from '@mantine/core';
import { useMounted } from '@mantine/hooks';
import {
  getNeutralColors,
  NeutralTint,
  PRIMARY_COLOR_OPTIONS,
  useThemeSettings,
} from './theme-settings';
import classes from './ThemeSettingsFields.module.css';

const ICON_SIZE = 18;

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

function PrimaryColorMixControl() {
  const theme = useMantineTheme();
  const { settings, setMixWithPrimary, setMixStrength } = useThemeSettings();
  const [preview, setPreview] = useState<number | null>(null);
  const strength = preview ?? settings.mixStrength;
  const colors =
    preview !== null && settings.mixWithPrimary && theme.primaryColor !== 'monochrome'
      ? getNeutralColors({ ...settings, mixStrength: preview })
      : null;

  return (
    <Stack gap={6} pt="md">
      {colors && (
        <InlineStyles
          selector=":root[data-mantine-color-scheme]"
          styles={Object.fromEntries(
            Object.entries(colors).flatMap(([name, shades]) =>
              shades.map((color, index) => [`--mantine-color-${name}-${index}`, color])
            )
          )}
        />
      )}
      <Group justify="space-between" wrap="nowrap">
        <Switch
          size="sm"
          label="Mix with primary color"
          checked={settings.mixWithPrimary}
          onChange={(event) => setMixWithPrimary(event.currentTarget.checked)}
        />
        <Text size="sm" c={settings.mixWithPrimary ? undefined : 'dimmed'}>
          {strength}%
        </Text>
      </Group>
      <Slider
        min={2}
        max={20}
        step={1}
        value={strength}
        onChange={setPreview}
        onChangeEnd={(value) => {
          setPreview(null);
          if (value !== settings.mixStrength) {
            setMixStrength(value);
          }
        }}
        label={(value) => `${value}%`}
        thumbLabel="Primary color mix amount"
        thumbValueText={(value) => `${value}%`}
        disabled={!settings.mixWithPrimary}
      />
    </Stack>
  );
}

export function ThemeSettingsFields() {
  const mounted = useMounted();
  const theme = useMantineTheme();
  const { setColorScheme } = useMantineColorScheme();
  const colorScheme = useComputedColorScheme('light', { getInitialValueInEffect: true });
  const { settings, setPrimaryColor, setNeutralTint } = useThemeSettings();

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
    <Stack gap="md">
      <SettingRow label="Color scheme">
        <SegmentedControl
          fullWidth
          size="sm"
          value={mounted ? colorScheme : 'light'}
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
              label: <SegmentLabel icon={<SnowflakeIcon size={ICON_SIZE} />}>Cold</SegmentLabel>,
            },
          ]}
        />
      </SettingRow>

      <Stack gap={0}>
        <SettingRow label="Primary color">
          <div className={classes.swatches}>{swatches}</div>
        </SettingRow>

        <Collapse expanded={settings.primaryColor !== 'monochrome'}>
          <PrimaryColorMixControl />
        </Collapse>
      </Stack>
    </Stack>
  );
}
