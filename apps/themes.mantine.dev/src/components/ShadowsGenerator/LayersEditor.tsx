'use client';

import { useState } from 'react';
import { IconPlus, IconTrash } from '@tabler/icons-react';
import {
  ActionIcon,
  Button,
  Code,
  ColorInput,
  NumberInput,
  SegmentedControl,
  Text,
} from '@mantine/core';
import {
  getShadowLayers,
  SHADOW_SIZES,
  type ShadowLayer,
  type ShadowSettings,
  type ShadowSize,
  toShadowValue,
} from '@/preview';
import classes from './ShadowsGenerator.module.css';

type NumberField = Exclude<keyof ShadowLayer, 'color'>;

const FIELDS: {
  key: NumberField;
  label: string;
  suffix: string;
  min?: number;
  max?: number;
}[] = [
  { key: 'x', label: 'X', suffix: 'px' },
  { key: 'y', label: 'Y', suffix: 'px' },
  { key: 'blur', label: 'Blur', suffix: 'px', min: 0 },
  { key: 'spread', label: 'Spread', suffix: 'px' },
  { key: 'opacity', label: 'Opacity', suffix: '%', min: 0, max: 100 },
];

const NEW_LAYER: ShadowLayer = { x: 0, y: 4, blur: 12, spread: 0, opacity: 10 };

function toLayerColor(value: string): ShadowLayer['color'] | null {
  const color = value.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(color)) {
    return color as ShadowLayer['color'];
  }

  if (/^#[0-9a-f]{3}$/.test(color)) {
    return `#${color
      .slice(1)
      .split('')
      .map((char) => char + char)
      .join('')}`;
  }

  return null;
}

interface LayerColorInputProps {
  index: number;
  value: ShadowLayer['color'];
  onChange: (color: ShadowLayer['color']) => void;
}

function LayerColorInput({ index, value, onChange }: LayerColorInputProps) {
  const [input, setInput] = useState<string | null>(null);

  const change = (next: string) => {
    setInput(next);
    if (next.trim() === '') {
      onChange(undefined);
      return;
    }

    const color = toLayerColor(next);
    if (color) {
      onChange(color);
    }
  };

  return (
    <ColorInput
      size="sm"
      label="Color"
      aria-label={`Layer ${index + 1} color`}
      placeholder="Shadow color"
      format="hex"
      withEyeDropper={false}
      value={input ?? value ?? ''}
      onChange={change}
      onBlur={() => setInput(null)}
      classNames={{ label: classes.fieldLabel }}
    />
  );
}

interface LayersEditorProps {
  state: ShadowSettings;
  onChange: (update: Partial<ShadowSettings>) => void;
  size: ShadowSize;
  onSizeChange: (size: ShadowSize) => void;

  /** CSS color used in the displayed value */
  color: string;
}

export function LayersEditor({ state, onChange, size, onSizeChange, color }: LayersEditorProps) {
  const custom = state.custom[size] !== undefined;
  const layers = getShadowLayers(state)[size];

  const setLayers = (next: ShadowLayer[]) =>
    onChange({ custom: { ...state.custom, [size]: next } });

  const setLayer = (index: number, layer: ShadowLayer) =>
    setLayers(layers.map((current, currentIndex) => (currentIndex === index ? layer : current)));

  const setField = (index: number, key: NumberField, value: number | string) => {
    if (typeof value === 'number') {
      setLayer(index, { ...layers[index], [key]: value });
    }
  };

  const setColor = (index: number, color: ShadowLayer['color']) => {
    const { color: _previous, ...layer } = layers[index];
    setLayer(index, color ? { ...layer, color } : layer);
  };

  const resetSize = () => {
    const { [size]: _removed, ...rest } = state.custom;
    onChange({ custom: rest });
  };

  return (
    <div className={classes.layers}>
      <div className={classes.layersHead}>
        <SegmentedControl
          size="sm"
          aria-label="Shadow size"
          data={[...SHADOW_SIZES]}
          value={size}
          onChange={(value) => onSizeChange(value as ShadowSize)}
          className={classes.sizeControl}
        />
        <div className={classes.layersStatus}>
          <Text size="sm">
            {custom ? 'Edited by hand' : 'Generated, edit any value to change it by hand'}
          </Text>
          {custom && (
            <Button variant="default" size="compact-sm" onClick={resetSize}>
              Use generated
            </Button>
          )}
        </div>
      </div>

      {layers.length === 0 && (
        <Text size="sm" className={classes.layersEmpty}>
          No shadow, add a layer to create one
        </Text>
      )}

      {layers.map((layer, index) => (
        <div key={index} className={classes.layer}>
          <div className={classes.layerHead}>
            <Text size="sm" className={classes.label}>
              Layer {index + 1}
            </Text>
            <ActionIcon
              variant="default"
              size="sm"
              aria-label={`Remove layer ${index + 1}`}
              onClick={() => setLayers(layers.filter((_, current) => current !== index))}
            >
              <IconTrash size={14} stroke={1.5} />
            </ActionIcon>
          </div>
          <div className={classes.layerFields}>
            {FIELDS.map((field) => (
              <NumberInput
                key={field.key}
                size="sm"
                label={field.label}
                aria-label={`Layer ${index + 1} ${field.label}`}
                value={layer[field.key]}
                onChange={(value) => setField(index, field.key, value)}
                suffix={field.suffix}
                min={field.min}
                max={field.max}
                clampBehavior="strict"
                decimalScale={1}
                step={1}
                classNames={{ label: classes.fieldLabel }}
              />
            ))}
            <LayerColorInput
              index={index}
              value={layer.color}
              onChange={(color) => setColor(index, color)}
            />
          </div>
        </div>
      ))}

      <div className={classes.layersFooter}>
        <Button
          variant="default"
          leftSection={<IconPlus size={16} stroke={1.5} />}
          onClick={() => setLayers([...layers, NEW_LAYER])}
        >
          Add layer
        </Button>
      </div>

      <Code block className={classes.layersValue}>
        {`--mantine-shadow-${size}: ${toShadowValue(layers, color, state.darkOpacity)};`}
      </Code>
    </div>
  );
}
