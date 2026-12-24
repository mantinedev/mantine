'use client';

import { useEffect, useState } from 'react';
import { ColorPicker, ColorSwatch, TextInput } from '@mantine/core';
import { toHex } from './palette';
import { isValidColor, normalizeHexInput } from './params';
import classes from './ColorsGenerator.module.css';

interface ColorFieldProps {
  label: string;
  description?: string;
  value: string;
  onChange: (value: string) => void;
}

export function ColorField({ label, description, value, onChange }: ColorFieldProps) {
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft((current) => (normalizeHexInput(current) === value ? current : value));
  }, [value]);

  return (
    <div className={classes.column}>
      <TextInput
        label={label}
        description={description}
        value={draft}
        error={isValidColor(draft) ? null : 'Enter a hex, oklch, rgb or hsl color'}
        leftSection={<ColorSwatch color={value} size={18} />}
        onChange={(event) => {
          const next = event.currentTarget.value;
          setDraft(next);
          if (isValidColor(next)) {
            onChange(normalizeHexInput(next));
          }
        }}
      />
      <ColorPicker
        fullWidth
        format="hex"
        saturationLabel={`${label} saturation and brightness`}
        hueLabel={`${label} hue`}
        value={toHex(value)}
        onChange={(next) => {
          setDraft(next);
          onChange(next);
        }}
      />
    </div>
  );
}
