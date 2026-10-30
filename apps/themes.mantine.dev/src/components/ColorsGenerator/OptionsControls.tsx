'use client';

import { Button, SegmentedControl, Stack, Text } from '@mantine/core';
import {
  COLOR_OPTION_RANGES,
  type ColorOptions,
  DEFAULT_COLOR_OPTIONS,
  isDefaultColorOptions,
} from '@/preview';
import { Control, ValueSlider } from '../EditorSidebar/controls';
import classes from './ColorsGenerator.module.css';

const SHADES = ['auto', ...Array.from({ length: 10 }, (_, index) => String(index))];

interface OptionsControlsProps {
  title: string;
  values: ColorOptions;
  resolvedShade: number;
  onChange: (update: Partial<ColorOptions>) => void;
}

export function OptionsControls({ title, values, resolvedShade, onChange }: OptionsControlsProps) {
  return (
    <Stack gap="md">
      <div className={classes.sectionHead}>
        <Text size="sm" className={classes.sectionLabel}>
          {title}
        </Text>
        {!isDefaultColorOptions(values) && (
          <Button
            variant="default"
            size="compact-xs"
            onClick={() => onChange(DEFAULT_COLOR_OPTIONS)}
          >
            Reset
          </Button>
        )}
      </div>

      <Control
        label="Base shade"
        value={values.shade === null ? `auto, shade ${resolvedShade}` : `shade ${values.shade}`}
      >
        <SegmentedControl
          fullWidth
          size="xs"
          value={values.shade === null ? 'auto' : String(values.shade)}
          onChange={(value) => onChange({ shade: value === 'auto' ? null : Number(value) })}
          data={SHADES.map((item) => ({ label: item === 'auto' ? 'Auto' : item, value: item }))}
        />
      </Control>

      <ValueSlider
        label="Lightest shade"
        thumbLabel={`${title}: Lightest shade`}
        value={values.lightest}
        min={COLOR_OPTION_RANGES.lightest.min}
        max={COLOR_OPTION_RANGES.lightest.max}
        format={(value) => `${value}% lightness`}
        onChange={(lightest) => onChange({ lightest })}
      />

      <ValueSlider
        label="Darkest shade"
        thumbLabel={`${title}: Darkest shade`}
        value={values.darkest}
        min={COLOR_OPTION_RANGES.darkest.min}
        max={COLOR_OPTION_RANGES.darkest.max}
        format={(value) => `${value}% lightness`}
        onChange={(darkest) => onChange({ darkest })}
      />

      <ValueSlider
        label="Light shades saturation"
        thumbLabel={`${title}: Light shades saturation`}
        value={values.lightChroma}
        min={COLOR_OPTION_RANGES.lightChroma.min}
        max={COLOR_OPTION_RANGES.lightChroma.max}
        step={5}
        format={(value) => `${value}% of base`}
        onChange={(lightChroma) => onChange({ lightChroma })}
      />

      <ValueSlider
        label="Dark shades saturation"
        thumbLabel={`${title}: Dark shades saturation`}
        value={values.darkChroma}
        min={COLOR_OPTION_RANGES.darkChroma.min}
        max={COLOR_OPTION_RANGES.darkChroma.max}
        step={5}
        format={(value) => `${value}% of base`}
        onChange={(darkChroma) => onChange({ darkChroma })}
      />

      <ValueSlider
        label="Hue shift"
        thumbLabel={`${title}: Hue shift`}
        value={values.hueShift}
        min={COLOR_OPTION_RANGES.hueShift.min}
        max={COLOR_OPTION_RANGES.hueShift.max}
        format={(value) => `${value > 0 ? '+' : ''}${value}°`}
        onChange={(hueShift) => onChange({ hueShift })}
      />
    </Stack>
  );
}
