'use client';

import { useState } from 'react';
import { Button, ColorInput, SegmentedControl, SimpleGrid, Stack, Text } from '@mantine/core';
import {
  getCustomSizes,
  isShadowColor,
  SHADOW_COLORS,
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
    </Stack>
  );
}

function formatOffset(value: number) {
  if (value === 0) {
    return 'None';
  }

  return value < 0 ? `${-value}% left` : `${value}% right`;
}

function formatLayers(value: number) {
  return value === 1 ? '1 layer' : `${value} layers`;
}

export function GeneratorControls({ state, onChange }: ControlsProps) {
  const customSizes = getCustomSizes(state);

  return (
    <Stack gap="md">
      {customSizes.length > 0 && (
        <div className={classes.notice}>
          <Text size="sm">
            {customSizes.length === 5
              ? 'All sizes use fixed values, these settings do not change them.'
              : customSizes.length === 1
                ? `${customSizes[0]} uses a fixed value, these settings do not change it.`
                : `${customSizes.join(', ')} use fixed values, these settings do not change them.`}
          </Text>
          <Button variant="default" size="compact-sm" onClick={() => onChange({ custom: {} })}>
            Generate all sizes
          </Button>
        </div>
      )}

      <SimpleGrid type="container" cols={{ base: 1, '420px': 3 }} spacing="lg" verticalSpacing="lg">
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
          label="Offset"
          thumbLabel="Horizontal offset"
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
        <ValueSlider
          label="Layers"
          value={state.layers}
          min={SHADOW_RANGES.layers.min}
          max={SHADOW_RANGES.layers.max}
          format={formatLayers}
          onChange={(layers) => onChange({ layers })}
        />
      </SimpleGrid>
    </Stack>
  );
}
