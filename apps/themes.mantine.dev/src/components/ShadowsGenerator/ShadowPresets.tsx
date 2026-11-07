'use client';

import { Text, UnstyledButton } from '@mantine/core';
import { createShadows, type ShadowColor, type ShadowSettings } from '@/preview';
import { applyShadowPreset, type ShadowPreset } from './shadow-presets';
import classes from './ShadowsGenerator.module.css';

interface ShadowPresetsProps {
  presets: ShadowPreset[];
  state: ShadowSettings;
  getColorValue: (color: ShadowColor) => string;
  onSelect: (settings: ShadowSettings) => void;
}

export function ShadowPresets({ presets, state, getColorValue, onSelect }: ShadowPresetsProps) {
  return (
    <div>
      <Text size="sm" className={classes.sectionLabel} mb="sm">
        Presets
      </Text>
      <div className={classes.presets}>
        {presets.map((preset) => {
          const settings = applyShadowPreset(state, preset);
          const sample = createShadows(settings, getColorValue(settings.color)).lg;

          return (
            <UnstyledButton
              key={preset.name}
              className={classes.preset}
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
