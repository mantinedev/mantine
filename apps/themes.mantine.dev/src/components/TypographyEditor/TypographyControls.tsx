'use client';

import { Button, Select, SimpleGrid, Stack, Switch, Text } from '@mantine/core';
import { upperFirst } from '@mantine/hooks';
import { FONT_WEIGHTS, HEADING_WRAPS, SYSTEM_FONT, SYSTEM_MONO_FONT } from '@/preview';
import { DraftNumberInput } from '../EditorSidebar/controls';
import { FontPicker } from '../FontPicker';
import {
  type FontWeights,
  HEADING_KEYS,
  type HeadingKey,
  type HeadingSettings,
  isDefaultTypographyState,
  SIZE_KEYS,
  type SizeKey,
  type TypographyState,
} from './params';
import { getTypeScaleSizes, matchTypeScale, TYPE_SCALE_RATIOS } from './theme';
import classes from './TypographyEditor.module.css';

const CUSTOM_SCALE = 'custom';

interface SectionProps {
  title: string;
  children: React.ReactNode;
}

function Section({ title, children }: SectionProps) {
  return (
    <section className={classes.controlsSection}>
      <Text size="sm" className={classes.sectionLabel}>
        {title}
      </Text>
      {children}
    </section>
  );
}

interface WeightSelectProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
}

function WeightSelect({ label, value, onChange }: WeightSelectProps) {
  return (
    <Select
      label={label}
      size="xs"
      data={FONT_WEIGHTS}
      value={String(value)}
      onChange={(next) => next && onChange(Number(next))}
      allowDeselect={false}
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

  const setSize = (group: 'fontSizes' | 'lineHeights', key: SizeKey, value: number) =>
    onChange({ [group]: { ...state[group], [key]: value } });

  const setHeading = (key: HeadingKey, patch: Partial<HeadingSettings>) =>
    onChange({ headings: { ...state.headings, [key]: { ...state.headings[key], ...patch } } });

  const applyScale = (ratio: string | null) => {
    if (!ratio || ratio === CUSTOM_SCALE) {
      return;
    }

    const sizes = getTypeScaleSizes(state.headings.h6.size, Number(ratio));
    onChange({
      headings: Object.fromEntries(
        HEADING_KEYS.map((key) => [key, { ...state.headings[key], size: sizes[key] }])
      ) as TypographyState['headings'],
    });
  };

  const scale = matchTypeScale(state) ?? CUSTOM_SCALE;

  return (
    <Stack gap="xl">
      <div className={classes.controlsHead}>
        <Text size="sm" className={classes.controlsTitle}>
          Typography
        </Text>
        {!isDefaultTypographyState(state) && (
          <Button variant="default" size="compact-xs" onClick={onReset}>
            Reset
          </Button>
        )}
      </div>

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

        <div className={classes.table} style={{ '--table-cols': 2 } as React.CSSProperties}>
          <span />
          <Text size="xs" className={classes.tableHead}>
            Font size
          </Text>
          <Text size="xs" className={classes.tableHead}>
            Line height
          </Text>
          {SIZE_KEYS.map((key) => (
            <div key={key} className={classes.tableRow}>
              <Text size="sm" className={classes.tableKey}>
                {key}
              </Text>
              <DraftNumberInput
                size="xs"
                aria-label={`${key} font size`}
                value={state.fontSizes[key]}
                min={8}
                max={64}
                step={1}
                decimalScale={2}
                suffix="px"
                onChange={(value) => setSize('fontSizes', key, value)}
              />
              <DraftNumberInput
                size="xs"
                aria-label={`${key} line height`}
                value={state.lineHeights[key]}
                min={1}
                max={2.5}
                step={0.05}
                decimalScale={2}
                onChange={(value) => setSize('lineHeights', key, value)}
              />
            </div>
          ))}
        </div>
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

        <div className={classes.table} style={{ '--table-cols': 3 } as React.CSSProperties}>
          <span />
          <Text size="xs" className={classes.tableHead}>
            Font size
          </Text>
          <Text size="xs" className={classes.tableHead}>
            Line height
          </Text>
          <Text size="xs" className={classes.tableHead}>
            Weight
          </Text>
          {HEADING_KEYS.map((key) => (
            <div key={key} className={classes.tableRow}>
              <Text size="sm" className={classes.tableKey}>
                {key}
              </Text>
              <DraftNumberInput
                size="xs"
                aria-label={`${key} font size`}
                value={state.headings[key].size}
                min={8}
                max={160}
                step={1}
                decimalScale={2}
                suffix="px"
                onChange={(value) => setHeading(key, { size: value })}
              />
              <DraftNumberInput
                size="xs"
                aria-label={`${key} line height`}
                value={state.headings[key].lineHeight}
                min={0.8}
                max={2.5}
                step={0.05}
                decimalScale={2}
                onChange={(value) => setHeading(key, { lineHeight: value })}
              />
              <DraftNumberInput
                size="xs"
                aria-label={`${key} font weight`}
                value={state.headings[key].weight}
                placeholder={String(state.headingsWeight)}
                min={100}
                max={900}
                step={100}
                onChange={(weight) => setHeading(key, { weight })}
                onClear={() => setHeading(key, { weight: null })}
              />
            </div>
          ))}
        </div>
      </Section>
    </Stack>
  );
}
