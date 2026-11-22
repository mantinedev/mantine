'use client';

import { useEffect, useState } from 'react';
import {
  CheckIcon,
  ColorInput,
  ColorSwatch,
  getContrastColor,
  NumberInput,
  type NumberInputProps,
  SimpleGrid,
  Slider,
  Switch,
  Text,
  useMantineTheme,
} from '@mantine/core';
import {
  getScaledValue,
  isHexColor,
  type PresetColorSwatch,
  SCALE_GROUPS,
  type ScaleGroup,
  type ScaleValue,
} from '@/preview';
import classes from './EditorSidebar.module.css';

interface ControlProps {
  label: string;
  value?: React.ReactNode;
  children: React.ReactNode;
}

export function Control({ label, value, children }: ControlProps) {
  return (
    <div>
      <div className={classes.controlHead}>
        <Text size="sm" className={classes.label}>
          {label}
        </Text>
        {value !== undefined && (
          <Text size="sm" className={classes.value}>
            {value}
          </Text>
        )}
      </div>
      {children}
    </div>
  );
}

interface ValueSliderProps {
  label: string;
  thumbLabel?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  format?: (value: number) => string;
  onChange: (value: number) => void;
}

export function ValueSlider({
  label,
  thumbLabel,
  value,
  min,
  max,
  step = 1,
  format = String,
  onChange,
}: ValueSliderProps) {
  return (
    <Control label={label} value={format(value)}>
      <Slider
        thumbLabel={thumbLabel ?? label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={onChange}
        label={format}
      />
    </Control>
  );
}

interface SwatchesProps {
  swatches: PresetColorSwatch[];
  value: string;
  onChange: (value: string) => void;
  children?: React.ReactNode;
}

export function Swatches({ swatches, value, onChange, children }: SwatchesProps) {
  const theme = useMantineTheme();

  return (
    <div className={classes.swatches}>
      {swatches.map((swatch) => (
        <ColorSwatch
          key={swatch.name}
          component="button"
          type="button"
          color={swatch.value}
          aria-label={swatch.name}
          aria-pressed={swatch.name === value}
          onClick={() => onChange(swatch.name)}
          className={classes.swatch}
          styles={
            swatch.split
              ? {
                  colorOverlay: {
                    background: `linear-gradient(135deg, ${swatch.split.light} 0 50%, ${swatch.split.dark} 50% 100%)`,
                  },
                }
              : undefined
          }
        >
          {swatch.name === value &&
            (swatch.split ? (
              <span className={classes.neutralCheck}>
                <CheckIcon className={classes.neutralCheckIcon} />
              </span>
            ) : (
              <CheckIcon
                size={10}
                color={getContrastColor({ color: swatch.value, theme, autoContrast: true })}
              />
            ))}
        </ColorSwatch>
      ))}
      {children}
    </div>
  );
}

interface HexColorInputProps {
  label: string;
  value: string | null;
  placeholder?: string;
  onChange: (value: string | null) => void;
}

export function HexColorInput({ label, value, placeholder, onChange }: HexColorInputProps) {
  const [draft, setDraft] = useState(value ?? '');

  useEffect(() => {
    setDraft(value ?? '');
  }, [value]);

  return (
    <ColorInput
      label={label}
      format="hex"
      value={draft}
      placeholder={placeholder}
      onChange={(next) => {
        setDraft(next);
        if (next.toLowerCase() === (value ?? '').toLowerCase()) {
          return;
        }

        if (next === '') {
          onChange(null);
        } else if (isHexColor(next)) {
          onChange(next);
        }
      }}
      onBlur={() => setDraft(value ?? '')}
      popoverProps={{ withinPortal: false }}
    />
  );
}

interface DraftNumberInputProps extends Omit<
  NumberInputProps,
  'value' | 'onChange' | 'min' | 'max'
> {
  value: number | null;
  min: number;
  max: number;
  onChange: (value: number) => void;

  /** Called when the input is cleared, if not set a cleared input restores the value on blur */
  onClear?: () => void;
}

export function DraftNumberInput({
  value,
  min,
  max,
  onChange,
  onClear,
  onBlur,
  ...others
}: DraftNumberInputProps) {
  const [draft, setDraft] = useState<number | string>(value ?? '');

  useEffect(() => {
    setDraft(value ?? '');
  }, [value]);

  const isCommittable = (next: number | string): next is number =>
    typeof next === 'number' && next >= min && next <= max;

  return (
    <NumberInput
      {...others}
      min={min}
      max={max}
      value={draft}
      onChange={(next) => {
        setDraft(next);
        if (next === '' && onClear) {
          onClear();
        } else if (isCommittable(next) && next !== value) {
          onChange(next);
        }
      }}
      onBlur={(event) => {
        setDraft((current) =>
          typeof current === 'number' || (current === '' && onClear) ? current : (value ?? '')
        );
        onBlur?.(event);
      }}
    />
  );
}

interface ScaleControlProps {
  group: ScaleGroup;
  label?: string;
  base: ScaleValue[];
  percent: number;
  values: Record<string, number> | null;
  onChange: (change: { percent: number; values: Record<string, number> | null }) => void;
}

export function ScaleControl({ group, label, base, percent, values, onChange }: ScaleControlProps) {
  const config = SCALE_GROUPS[group];
  const individual = values !== null;
  const precision = config.step < 1 ? 2 : 0;

  const startIndividual = () =>
    onChange({
      percent: 100,
      values: Object.fromEntries(
        base.map((item) => [item.key, getScaledValue(item.value, percent, group)])
      ),
    });

  return (
    <div className={classes.scale}>
      <div className={classes.controlHead}>
        <Text size="sm" className={classes.label}>
          {label ?? config.label}
        </Text>
        <Switch
          size="xs"
          label="Edit each"
          checked={individual}
          onChange={(event) =>
            event.currentTarget.checked
              ? startIndividual()
              : onChange({ percent: 100, values: null })
          }
        />
      </div>

      {individual ? (
        <SimpleGrid cols={2} spacing="xs" verticalSpacing="xs">
          {base.map((item) => (
            <DraftNumberInput
              key={item.key}
              size="xs"
              label={item.key}
              value={values[item.key] ?? item.value}
              min={config.min}
              max={config.max}
              step={config.step}
              decimalScale={precision}
              suffix={config.unit === 'px' ? 'px' : undefined}
              onChange={(next) =>
                onChange({ percent: 100, values: { ...values, [item.key]: next } })
              }
            />
          ))}
        </SimpleGrid>
      ) : (
        <>
          <Slider
            thumbLabel={config.label}
            min={config.scaleMin}
            max={config.scaleMax}
            step={5}
            value={percent}
            onChange={(next) => onChange({ percent: next, values: null })}
            label={(next) => `${next}%`}
          />
          <Text size="xs" className={classes.scaleValues}>
            {base
              .map(
                (item) => `${item.key} ${getScaledValue(item.value, percent, group)}${config.unit}`
              )
              .join(', ')}
          </Text>
        </>
      )}
    </div>
  );
}
