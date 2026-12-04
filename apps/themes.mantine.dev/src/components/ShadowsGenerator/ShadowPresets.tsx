'use client';

import { Text, UnstyledButton } from '@mantine/core';
import { createShadows, type ShadowColor, type ShadowSettings } from '@/preview';
import { applyShadowPreset, isShadowPresetActive, type ShadowPreset } from './shadow-presets';
import classes from './ShadowsGenerator.module.css';

interface ShadowPresetsProps {
  presets: ShadowPreset[];
  state: ShadowSettings;

  /** Color applied with presets that do not set their own color */
  baseColor: ShadowColor;
  getColorValue: (color: ShadowColor) => string;
  onSelect: (settings: ShadowSettings) => void;
}

export function ShadowPresets({
  presets,
  state,
  baseColor,
  getColorValue,
  onSelect,
}: ShadowPresetsProps) {
  const active = presets.find((preset) => isShadowPresetActive(preset, state));

  return (
    <div className={classes.presetsSection}>
      <Text size="sm" className={classes.sectionLabel} mb="sm">
        Presets
      </Text>
      <div
        className={classes.presets}
        style={{ '--preset-cols': Math.ceil(presets.length / 2) } as React.CSSProperties}
      >
        {presets.map((preset) => {
          const settings = applyShadowPreset(preset, baseColor);
          const sample = createShadows(settings, getColorValue(settings.color)).lg;
          const selected = preset === active;

          return (
            <UnstyledButton
              key={preset.name}
              className={classes.preset}
              data-active={selected || undefined}
              aria-pressed={selected}
              onClick={() => onSelect(settings)}
            >
              <span className={classes.presetStage}>
                <span className={classes.presetCard} style={{ boxShadow: sample }} />
              </span>
              <span className={classes.presetName}>{preset.name}</span>
            </UnstyledButton>
          );
        })}
      </div>
    </div>
  );
}
