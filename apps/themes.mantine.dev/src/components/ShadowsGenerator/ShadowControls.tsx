'use client';

import { useState } from 'react';
import { Button, ColorInput, SegmentedControl, Stack, Switch, Text } from '@mantine/core';
import {
  getCustomSizes,
  isDefaultGenerator,
  isShadowColor,
  SHADOW_COLORS,
  SHADOW_DEFAULTS,
  SHADOW_RANGES,
  type ShadowColor,
  type ShadowSettings,
} from '@/preview';
import { Control, ValueSlider } from '../EditorSidebar/controls';
import classes from './ShadowsGenerator.module.css';

const DEFAULT_CUSTOM_COLOR: ShadowColor = '#1e293b';

const COLOR_OPTIONS = [
  { value: 'black', label: 'Black' },
  { value: 'gray', label: 'Gray' },
  { value: 'primary', label: 'Primary' },
  { value: 'custom', label: 'Custom' },
];

interface ControlsProps {
  state: ShadowSettings;
  onChange: (update: Partial<ShadowSettings>) => void;
}

export function ColorControls({ state, onChange }: ControlsProps) {
  const custom = !(SHADOW_COLORS as readonly string[]).includes(state.color);
  const [lastCustom, setLastCustom] = useState<ShadowColor>(
    custom ? state.color : DEFAULT_CUSTOM_COLOR
  );
  const [input, setInput] = useState<string | null>(null);

  const changeInput = (value: string) => {
    setInput(value);
    const color = value.trim().toLowerCase();
    if (isShadowColor(color) && color.startsWith('#')) {
      setLastCustom(color);
      onChange({ color });
    }
  };

  return (
    <Stack gap="md">
      <Text size="sm" className={classes.sectionLabel}>
        Color
      </Text>

      <Control label="Shadow color">
        <SegmentedControl
          fullWidth
          size="xs"
          aria-label="Shadow color"
          data={COLOR_OPTIONS}
          value={custom ? 'custom' : state.color}
          onChange={(value) =>
            onChange({
              color: value === 'custom' ? lastCustom : (value as ShadowColor),
            })
          }
        />
      </Control>

      {custom && (
        <ColorInput
          label="Custom color"
          format="hex"
          value={input ?? state.color}
          onChange={changeInput}
          onBlur={() => setInput(null)}
          classNames={{ label: classes.label }}
        />
      )}

      <Switch
        label="Stronger shadows in dark color scheme"
        description="Dark backgrounds hide shadows, the value is exported with light-dark() to raise opacity in dark color scheme only"
        checked={state.darkOpacity !== null}
        onChange={(event) => onChange({ darkOpacity: event.currentTarget.checked ? 200 : null })}
        classNames={{ label: classes.label }}
      />

      {state.darkOpacity !== null && (
        <ValueSlider
          label="Dark color scheme opacity"
          value={state.darkOpacity}
          min={SHADOW_RANGES.darkOpacity.min}
          max={SHADOW_RANGES.darkOpacity.max}
          step={10}
          format={(value) => `${value}% of light`}
          onChange={(darkOpacity) => onChange({ darkOpacity })}
        />
      )}
    </Stack>
  );
}

function formatOffset(value: number) {
  if (value === 0) {
    return 'None';
  }

  return value < 0 ? `${-value}% left` : `${value}% right`;
}

export function GeneratorControls({ state, onChange }: ControlsProps) {
  const customSizes = getCustomSizes(state);

  return (
    <Stack gap="md">
      <div className={classes.sectionHead}>
        <Text size="sm" className={classes.sectionLabel}>
          Generated shadows
        </Text>
        {!isDefaultGenerator(state) && (
          <Button
            variant="default"
            size="compact-xs"
            onClick={() =>
              onChange({
                strength: SHADOW_DEFAULTS.strength,
                size: SHADOW_DEFAULTS.size,
                distance: SHADOW_DEFAULTS.distance,
                offset: SHADOW_DEFAULTS.offset,
                spread: SHADOW_DEFAULTS.spread,
                layers: SHADOW_DEFAULTS.layers,
              })
            }
          >
            Reset
          </Button>
        )}
      </div>

      {customSizes.length > 0 && (
        <div className={classes.notice}>
          <Text size="sm">
            {customSizes.length === 5
              ? 'All sizes are edited by hand, these settings do not change them.'
              : `${customSizes.join(', ')} ${customSizes.length === 1 ? 'is' : 'are'} edited by hand, these settings do not change ${customSizes.length === 1 ? 'it' : 'them'}.`}
          </Text>
          <Button variant="default" size="compact-sm" onClick={() => onChange({ custom: {} })}>
            Generate all sizes
          </Button>
        </div>
      )}

      <ValueSlider
        label="Opacity"
        value={state.strength}
        min={SHADOW_RANGES.strength.min}
        max={SHADOW_RANGES.strength.max}
        format={(value) => (value === 0 ? 'No shadows' : `${value}%`)}
        onChange={(strength) => onChange({ strength })}
      />
      <ValueSlider
        label="Blur"
        value={state.size}
        min={SHADOW_RANGES.size.min}
        max={SHADOW_RANGES.size.max}
        step={5}
        format={(value) => `${value}%`}
        onChange={(size) => onChange({ size })}
      />
      <ValueSlider
        label="Elevation"
        value={state.distance}
        min={SHADOW_RANGES.distance.min}
        max={SHADOW_RANGES.distance.max}
        step={5}
        format={(value) => (value === 0 ? 'Flat' : `${value}%`)}
        onChange={(distance) => onChange({ distance })}
      />
      <ValueSlider
        label="Horizontal offset"
        value={state.offset}
        min={SHADOW_RANGES.offset.min}
        max={SHADOW_RANGES.offset.max}
        step={5}
        format={formatOffset}
        onChange={(offset) => onChange({ offset })}
      />
      <ValueSlider
        label="Spread"
        value={state.spread}
        min={SHADOW_RANGES.spread.min}
        max={SHADOW_RANGES.spread.max}
        format={(value) => `${value}% of blur`}
        onChange={(spread) => onChange({ spread })}
      />
      <Control
        label="Layers"
        value={state.layers === 1 ? 'Single layer' : `${state.layers} layers`}
      >
        <SegmentedControl
          fullWidth
          size="xs"
          aria-label="Layers"
          data={['1', '2', '3', '4']}
          value={String(state.layers)}
          onChange={(value) => onChange({ layers: Number(value) })}
        />
      </Control>
    </Stack>
  );
}
