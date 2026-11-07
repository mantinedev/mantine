'use client';

import { UnstyledButton } from '@mantine/core';
import { useGoogleFonts } from '@/hooks/use-google-fonts';
import { getGoogleFontsUrl, resolveFontStack, useStylesheets } from '@/preview';
import type { TypographyState } from './params';
import {
  isTypographyPresetActive,
  TYPOGRAPHY_PRESET_FAMILIES,
  TYPOGRAPHY_PRESETS,
  TYPOGRAPHY_PRESETS_PREVIEW_TEXT,
} from './typography-presets';
import classes from './TypographyEditor.module.css';

interface TypographyPresetsProps {
  state: TypographyState;
  onSelect: (state: TypographyState) => void;
}

export function TypographyPresets({ state, onSelect }: TypographyPresetsProps) {
  const fonts = useGoogleFonts(TYPOGRAPHY_PRESET_FAMILIES);
  useStylesheets([getGoogleFontsUrl(Array.from(fonts.values()), TYPOGRAPHY_PRESETS_PREVIEW_TEXT)]);

  return (
    <div className={classes.presets}>
      {TYPOGRAPHY_PRESETS.map((preset) => {
        const active = isTypographyPresetActive(preset, state);

        return (
          <UnstyledButton
            key={preset.name}
            className={classes.preset}
            aria-label={`${preset.name}: ${preset.state.headingsFont} and ${preset.state.font}`}
            aria-pressed={active}
            data-active={active || undefined}
            onClick={() => onSelect(preset.state)}
          >
            <span className={classes.presetStage}>
              <span
                className={classes.presetHeadingsFont}
                style={{
                  fontFamily: resolveFontStack(preset.state.headingsFont, fonts),
                  fontWeight: preset.state.headingsWeight,
                }}
              >
                {preset.state.headingsFont}
              </span>
              <span
                className={classes.presetBodyFont}
                style={{
                  fontFamily: resolveFontStack(preset.state.font, fonts),
                  fontWeight: preset.state.weights.regular,
                }}
              >
                {preset.state.font}
              </span>
            </span>
            <span className={classes.presetName}>{preset.name}</span>
          </UnstyledButton>
        );
      })}
    </div>
  );
}
