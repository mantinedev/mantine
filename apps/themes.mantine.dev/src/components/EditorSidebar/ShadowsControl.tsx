'use client';

import { useCallback, useState } from 'react';
import { IconShadow } from '@tabler/icons-react';
import { Button, Input, Text, useComputedColorScheme } from '@mantine/core';
import {
  createShadows,
  EMPTY_SHADOW_OVERRIDES,
  getCustomPalettes,
  getPrimaryShades,
  getShadowColorValue,
  getShadowSettings,
  hasShadowOverrides,
  type PresetThemeInfo,
  resolveNeutral,
  SHADOW_SIZES,
  type ShadowColor,
  type ThemeOverrides,
  toShadowOverrides,
} from '@/preview';
import { ShadowsGeneratorModal } from '../ShadowsGenerator';
import classes from './EditorSidebar.module.css';

function resolveShadowColor(
  color: ShadowColor,
  info: PresetThemeInfo,
  overrides: ThemeOverrides,
  scheme: 'light' | 'dark'
) {
  if (color === 'gray') {
    return (resolveNeutral('gray', overrides.grayNeutral, overrides.grayCustom) ?? info.gray)[9];
  }

  if (color === 'primary') {
    const palettes = getCustomPalettes(overrides, info.colorNames);
    return getPrimaryShades(info, overrides.primaryColor, palettes, scheme)[9] ?? '#000';
  }

  return getShadowColorValue(color);
}

interface ShadowsControlProps {
  info: PresetThemeInfo;
  overrides: ThemeOverrides;
  setParams: (values: Partial<ThemeOverrides>) => void;
}

export function ShadowsControl({ info, overrides, setParams }: ShadowsControlProps) {
  const [opened, setOpened] = useState(false);
  const custom = hasShadowOverrides(overrides);
  const settings = getShadowSettings(overrides);
  const scheme = useComputedColorScheme('light');

  const getColorValue = useCallback(
    (color: ShadowColor) => resolveShadowColor(color, info, overrides, scheme),
    [info, overrides, scheme]
  );

  const shadows = custom
    ? createShadows(settings, getColorValue(settings.color))
    : info.shadows[scheme];

  return (
    <div className={classes.shadows}>
      <div className={classes.shadowsHead}>
        <Input.Label labelElement="div">{custom ? 'Custom shadows' : 'Preset shadows'}</Input.Label>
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
      >
        Open shadows editor
      </Button>

      <ShadowsGeneratorModal
        opened={opened}
        initial={settings}
        themeShadows={info.shadows[scheme]}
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
