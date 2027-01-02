'use client';

import { useState } from 'react';
import { Button, Select, SimpleGrid, Stack, Switch, Text } from '@mantine/core';
import { upperFirst } from '@mantine/hooks';
import {
  FONT_WEIGHTS,
  getScaledValue,
  HEADING_WRAPS,
  SCALE_GROUPS,
  type ScaleGroup,
  type ScaleValue,
  SYSTEM_FONT,
  SYSTEM_MONO_FONT,
} from '@/preview';
import { ScaleControl } from '../EditorSidebar/controls';
import { FontPicker } from '../FontPicker';
import {
  DEFAULT_TYPOGRAPHY_STATE,
  type FontWeights,
  HEADING_KEYS,
  type HeadingKey,
  type HeadingSettings,
  isDefaultTypographyState,
  type TypographyState,
} from './params';
import { getTypeScaleSizes, matchTypeScale, TYPE_SCALE_RATIOS } from './theme';
import { TypographyPresets } from './TypographyPresets';
import classes from './TypographyEditor.module.css';

const CUSTOM_SCALE = 'custom';
const SCALE_STEP = 5;

function toScaleValues(values: Record<string, number>): ScaleValue[] {
  return Object.entries(values).map(([key, value]) => ({ key, value }));
}

function pickHeadings(field: 'size' | 'lineHeight', headings: TypographyState['headings']) {
  return Object.fromEntries(HEADING_KEYS.map((key) => [key, headings[key][field]])) as Record<
    HeadingKey,
    number
  >;
}

const SCALE_BASES: Record<ScaleGroup, ScaleValue[]> = {
  fontSizes: toScaleValues(DEFAULT_TYPOGRAPHY_STATE.fontSizes),
  lineHeights: toScaleValues(DEFAULT_TYPOGRAPHY_STATE.lineHeights),
  headingSizes: toScaleValues(pickHeadings('size', DEFAULT_TYPOGRAPHY_STATE.headings)),
  headingLineHeights: toScaleValues(pickHeadings('lineHeight', DEFAULT_TYPOGRAPHY_STATE.headings)),
  spacing: [],
  radius: [],
};

function scaleValues(group: ScaleGroup, percent: number) {
  return Object.fromEntries(
    SCALE_BASES[group].map((item) => [item.key, getScaledValue(item.value, percent, group)])
  );
}

function findScalePercent(group: ScaleGroup, values: Record<string, number>) {
  const { scaleMin, scaleMax } = SCALE_GROUPS[group];
  for (let percent = scaleMin; percent <= scaleMax; percent += SCALE_STEP) {
    if (
      SCALE_BASES[group].every(
        (item) => getScaledValue(item.value, percent, group) === values[item.key]
      )
    ) {
      return percent;
    }
  }

  return null;
}

interface ScaleSettingProps {
  group: ScaleGroup;
  values: Record<string, number>;
  onChange: (values: Record<string, number>) => void;
}

function ScaleSetting({ group, values, onChange }: ScaleSettingProps) {
  const [editEach, setEditEach] = useState(false);
  const percent = findScalePercent(group, values);
  const individual = editEach || percent === null;

  return (
    <ScaleControl
      group={group}
      base={SCALE_BASES[group]}
      percent={percent ?? 100}
      values={individual ? values : null}
      onChange={(change) => {
        setEditEach(change.values !== null);
        onChange(change.values ?? scaleValues(group, change.percent));
      }}
    />
  );
}

interface SectionProps {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}

function Section({ title, action, children }: SectionProps) {
  return (
    <section className={classes.controlsSection}>
      <div className={classes.sectionHead}>
        <Text className={classes.sectionTitle}>{title}</Text>
        {action}
      </div>
      {children}
    </section>
  );
}

interface WeightSelectProps {
  label: string;
  value: number | null;
  placeholder?: string;
  onChange: (value: number) => void;

  /** Called when the value is cleared, the select is not clearable if not set */
  onClear?: () => void;
}

function WeightSelect({ label, value, placeholder, onChange, onClear }: WeightSelectProps) {
  return (
    <Select
      label={label}
      size="xs"
      data={FONT_WEIGHTS}
      value={value === null ? null : String(value)}
      placeholder={placeholder}
      onChange={(next) => (next ? onChange(Number(next)) : onClear?.())}
      clearable={!!onClear}
      allowDeselect={!!onClear}
      comboboxProps={{ withinPortal: false }}
    />
  );
}

interface TypographyControlsProps {
  state: TypographyState;
  onChange: (update: Partial<TypographyState>) => void;
  onReset: () => void;
}

export function TypographyControls({ state, onChange, onReset }: TypographyControlsProps) {
  const setWeight = (key: keyof FontWeights, value: number) =>
    onChange({ weights: { ...state.weights, [key]: value } });

  const setHeading = (key: HeadingKey, patch: Partial<HeadingSettings>) =>
    onChange({ headings: { ...state.headings, [key]: { ...state.headings[key], ...patch } } });

  const setHeadings = (field: 'size' | 'lineHeight', values: Record<string, number>) =>
    onChange({
      headings: Object.fromEntries(
        HEADING_KEYS.map((key) => [key, { ...state.headings[key], [field]: values[key] }])
      ) as TypographyState['headings'],
    });

  const applyScale = (ratio: string | null) => {
    if (!ratio || ratio === CUSTOM_SCALE) {
      return;
    }

    setHeadings('size', getTypeScaleSizes(state.headings.h6.size, Number(ratio)));
  };

  const scale = matchTypeScale(state) ?? CUSTOM_SCALE;

  return (
    <Stack gap="xl">
      <Section
        title="Presets"
        action={
          !isDefaultTypographyState(state) && (
            <Button variant="default" size="compact-xs" onClick={onReset}>
              Reset all
            </Button>
          )
        }
      >
        <TypographyPresets state={state} onSelect={onChange} />
      </Section>

      <Section title="Fonts">
        <FontPicker
          label="Body font"
          defaultFamily={SYSTEM_FONT}
          value={state.font}
          onChange={(font) => onChange({ font })}
        />
        <FontPicker
          label="Headings font"
          defaultFamily={state.font ?? SYSTEM_FONT}
          value={state.headingsFont}
          onChange={(headingsFont) => onChange({ headingsFont })}
        />
        <FontPicker
          label="Monospace font"
          defaultFamily={SYSTEM_MONO_FONT}
          defaultFilter="mono"
          value={state.monoFont}
          onChange={(monoFont) => onChange({ monoFont })}
        />
        <Switch
          label="Font smoothing"
          description="Sets -webkit-font-smoothing: antialiased on the body"
          checked={state.smoothing}
          onChange={(event) => onChange({ smoothing: event.currentTarget.checked })}
          classNames={{ label: classes.switchLabel }}
        />
      </Section>

      <Section title="Text">
        <SimpleGrid cols={3} spacing="xs">
          <WeightSelect
            label="Regular"
            value={state.weights.regular}
            onChange={(value) => setWeight('regular', value)}
          />
          <WeightSelect
            label="Medium"
            value={state.weights.medium}
            onChange={(value) => setWeight('medium', value)}
          />
          <WeightSelect
            label="Bold"
            value={state.weights.bold}
            onChange={(value) => setWeight('bold', value)}
          />
        </SimpleGrid>

        <ScaleSetting
          group="fontSizes"
          values={state.fontSizes}
          onChange={(fontSizes) => onChange({ fontSizes: { ...state.fontSizes, ...fontSizes } })}
        />
        <ScaleSetting
          group="lineHeights"
          values={state.lineHeights}
          onChange={(lineHeights) =>
            onChange({ lineHeights: { ...state.lineHeights, ...lineHeights } })
          }
        />
      </Section>

      <Section title="Headings">
        <SimpleGrid cols={2} spacing="xs">
          <WeightSelect
            label="Weight"
            value={state.headingsWeight}
            onChange={(headingsWeight) => onChange({ headingsWeight })}
          />
          <Select
            label="Text wrap"
            size="xs"
            data={HEADING_WRAPS.map((value) => ({ value, label: upperFirst(value) }))}
            value={state.headingsWrap}
            onChange={(value) =>
              value && onChange({ headingsWrap: value as TypographyState['headingsWrap'] })
            }
            allowDeselect={false}
            comboboxProps={{ withinPortal: false }}
          />
        </SimpleGrid>

        <Select
          label="Type scale"
          description="Sets heading sizes from the h6 size and a common ratio"
          size="xs"
          data={[...TYPE_SCALE_RATIOS, { value: CUSTOM_SCALE, label: 'Custom', disabled: true }]}
          value={scale}
          onChange={applyScale}
          allowDeselect={false}
          comboboxProps={{ withinPortal: false }}
        />

        <ScaleSetting
          group="headingSizes"
          values={pickHeadings('size', state.headings)}
          onChange={(values) => setHeadings('size', values)}
        />
        <ScaleSetting
          group="headingLineHeights"
          values={pickHeadings('lineHeight', state.headings)}
          onChange={(values) => setHeadings('lineHeight', values)}
        />

        <div>
          <Text size="sm" className={classes.controlLabel}>
            Heading weights
          </Text>
          <SimpleGrid cols={3} spacing="xs" verticalSpacing="xs">
            {HEADING_KEYS.map((key) => (
              <WeightSelect
                key={key}
                label={key}
                value={state.headings[key].weight}
                placeholder={String(state.headingsWeight)}
                onChange={(weight) => setHeading(key, { weight })}
                onClear={() => setHeading(key, { weight: null })}
              />
            ))}
          </SimpleGrid>
        </div>
      </Section>
    </Stack>
  );
}
