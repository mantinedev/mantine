'use client';

import { useMemo } from 'react';
import { generateColors } from '@mantine/colors-generator';
import { Text, UnstyledButton } from '@mantine/core';
import { type ColorOptions, DEFAULT_COLOR_OPTIONS, toGenerateColorsOptions } from '@/preview';
import { COLOR_PRESETS, type ColorPreset } from './color-presets';
import type { GeneratorState } from './params';
import classes from './ColorsGenerator.module.css';

function isSameOptions(a: ColorOptions, b: ColorOptions) {
  return (Object.keys(DEFAULT_COLOR_OPTIONS) as (keyof ColorOptions)[]).every(
    (key) => a[key] === b[key]
  );
}

function isPresetActive(preset: ColorPreset, state: GeneratorState) {
  return (
    preset.color.toLowerCase() === state.color.toLowerCase() &&
    (preset.darkColor ?? '').toLowerCase() === (state.darkColor ?? '').toLowerCase() &&
    Boolean(preset.dark) === state.virtual &&
    isSameOptions({ ...DEFAULT_COLOR_OPTIONS, ...preset.light }, state.light) &&
    (!preset.dark || isSameOptions({ ...DEFAULT_COLOR_OPTIONS, ...preset.dark }, state.dark))
  );
}

interface PresetsProps {
  state: GeneratorState;
  onSelect: (preset: ColorPreset) => void;
}

export function Presets({ state, onSelect }: PresetsProps) {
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
        {COLOR_PRESETS.map((preset, index) => {
          const active = isPresetActive(preset, state);

          return (
            <UnstyledButton
              key={`${preset.name}-${preset.color}`}
              className={classes.preset}
              aria-pressed={active}
              data-active={active || undefined}
              onClick={() => onSelect(preset)}
            >
              <span className={classes.presetStrip}>
                {strips[index].map((shade, shadeIndex) => (
                  <span
                    key={shadeIndex}
                    className={classes.presetShade}
                    style={{ backgroundColor: shade }}
                  />
                ))}
              </span>
              <span className={classes.presetName}>{preset.name}</span>
            </UnstyledButton>
          );
        })}
      </div>
    </div>
  );
}
