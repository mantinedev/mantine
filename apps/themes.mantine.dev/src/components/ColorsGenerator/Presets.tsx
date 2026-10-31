'use client';

import { useMemo } from 'react';
import { generateColors } from '@mantine/colors-generator';
import { Button, Text } from '@mantine/core';
import { DEFAULT_COLOR_OPTIONS, toGenerateColorsOptions } from '@/preview';
import { COLOR_PRESETS, type ColorPreset } from './color-presets';
import classes from './ColorsGenerator.module.css';

interface PresetsProps {
  onSelect: (preset: ColorPreset) => void;
}

export function Presets({ onSelect }: PresetsProps) {
  const strips = useMemo(
    () =>
      COLOR_PRESETS.map((preset) =>
        generateColors(
          preset.color,
          toGenerateColorsOptions({ ...DEFAULT_COLOR_OPTIONS, ...preset.light })
        )
      ),
    []
  );

  return (
    <div>
      <Text size="sm" className={classes.sectionLabel} mb="sm">
        Presets
      </Text>
      <div className={classes.presets}>
        {COLOR_PRESETS.map((preset, index) => (
          <Button
            key={`${preset.name}-${preset.color}`}
            variant="default"
            onClick={() => onSelect(preset)}
            leftSection={
              <span className={classes.presetStrip}>
                {strips[index].map((shade, shadeIndex) => (
                  <span
                    key={shadeIndex}
                    className={classes.presetShade}
                    style={{ backgroundColor: shade }}
                  />
                ))}
              </span>
            }
          >
            {preset.name}
          </Button>
        ))}
      </div>
    </div>
  );
}
