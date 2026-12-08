'use client';

import { Button, SimpleGrid, Stack, Text } from '@mantine/core';
import {
  COLOR_OPTION_RANGES,
  type ColorOptions,
  DEFAULT_COLOR_OPTIONS,
  isDefaultColorOptions,
} from '@/preview';
import { ValueSlider } from '../EditorSidebar/controls';
import classes from './ColorsGenerator.module.css';

const AUTO_SHADE = -1;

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

      <SimpleGrid cols={2} spacing="md" verticalSpacing="lg">
        <ValueSlider
          label="Base shade"
          thumbLabel={`${title}: Base shade`}
          value={values.shade ?? AUTO_SHADE}
          min={AUTO_SHADE}
          max={9}
          format={(value) => (value === AUTO_SHADE ? `auto, ${resolvedShade}` : String(value))}
          onChange={(value) => onChange({ shade: value === AUTO_SHADE ? null : value })}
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

        <ValueSlider
          label="Lightest shade"
          thumbLabel={`${title}: Lightest shade lightness`}
          value={values.lightest}
          min={COLOR_OPTION_RANGES.lightest.min}
          max={COLOR_OPTION_RANGES.lightest.max}
          format={(value) => `${value}%`}
          onChange={(lightest) => onChange({ lightest })}
        />

        <ValueSlider
          label="Darkest shade"
          thumbLabel={`${title}: Darkest shade lightness`}
          value={values.darkest}
          min={COLOR_OPTION_RANGES.darkest.min}
          max={COLOR_OPTION_RANGES.darkest.max}
          format={(value) => `${value}%`}
          onChange={(darkest) => onChange({ darkest })}
        />

        <ValueSlider
          label="Light saturation"
          thumbLabel={`${title}: Light shades saturation, percent of base`}
          value={values.lightChroma}
          min={COLOR_OPTION_RANGES.lightChroma.min}
          max={COLOR_OPTION_RANGES.lightChroma.max}
          step={5}
          format={(value) => `${value}%`}
          onChange={(lightChroma) => onChange({ lightChroma })}
        />

        <ValueSlider
          label="Dark saturation"
          thumbLabel={`${title}: Dark shades saturation, percent of base`}
          value={values.darkChroma}
          min={COLOR_OPTION_RANGES.darkChroma.min}
          max={COLOR_OPTION_RANGES.darkChroma.max}
          step={5}
          format={(value) => `${value}%`}
          onChange={(darkChroma) => onChange({ darkChroma })}
        />
      </SimpleGrid>
    </Stack>
  );
}
