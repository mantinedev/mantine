'use client';

import { useCallback, useState } from 'react';
import { IconShadow } from '@tabler/icons-react';
import { Button, Text } from '@mantine/core';
import {
  createShadows,
  EMPTY_SHADOW_OVERRIDES,
  getCustomPalettes,
  getShadowColorValue,
  getShadowSettings,
  hasShadowOverrides,
  type PresetThemeInfo,
  SHADOW_SIZES,
  type ShadowColor,
  type ThemeOverrides,
  toShadowOverrides,
} from '@/preview';
import { ShadowsGeneratorModal } from '../ShadowsGenerator';
import classes from './EditorSidebar.module.css';

function resolveShadowColor(color: ShadowColor, info: PresetThemeInfo, overrides: ThemeOverrides) {
  if (color === 'gray') {
    return info.gray[9];
  }

  if (color === 'primary') {
    const name = overrides.primaryColor ?? info.primaryColor;
    const shades =
      getCustomPalettes(overrides).find((palette) => palette.name === name)?.shades ??
      info.swatches.find((swatch) => swatch.name === name)?.shades;
    return shades?.[9] ?? '#000';
  }

  return getShadowColorValue(color);
}

interface ShadowsControlProps {
  info: PresetThemeInfo | null;
  overrides: ThemeOverrides;
  setParams: (values: Partial<ThemeOverrides>) => void;
}

export function ShadowsControl({ info, overrides, setParams }: ShadowsControlProps) {
  const [opened, setOpened] = useState(false);
  const custom = hasShadowOverrides(overrides);
  const settings = getShadowSettings(overrides);

  const getColorValue = useCallback(
    (color: ShadowColor) => (info ? resolveShadowColor(color, info, overrides) : '#000'),
    [info, overrides]
  );

  const shadows = info
    ? custom
      ? createShadows(settings, getColorValue(settings.color))
      : info.shadows
    : null;

  return (
    <div className={classes.shadows}>
      <div className={classes.shadowsHead}>
        <Text size="sm" className={classes.label}>
          {custom ? 'Custom shadows' : 'Preset shadows'}
        </Text>
        {custom && (
          <Button
            variant="default"
            size="compact-xs"
            onClick={() => setParams(EMPTY_SHADOW_OVERRIDES)}
          >
            Use preset
          </Button>
        )}
      </div>

      <div className={classes.shadowTiles}>
        {SHADOW_SIZES.map((size) => (
          <div key={size} className={classes.shadowTile} style={{ boxShadow: shadows?.[size] }}>
            <Text size="xs">{size}</Text>
          </div>
        ))}
      </div>

      <Button
        variant="default"
        fullWidth
        leftSection={<IconShadow size={18} stroke={1.5} />}
        onClick={() => setOpened(true)}
        disabled={!info}
      >
        Open shadows editor
      </Button>

      <ShadowsGeneratorModal
        opened={opened}
        initial={settings}
        themeShadows={info?.shadows ?? null}
        getColorValue={getColorValue}
        onSubmit={(next) => {
          setParams(toShadowOverrides(next));
          setOpened(false);
        }}
        onClose={() => setOpened(false)}
      />
    </div>
  );
}
