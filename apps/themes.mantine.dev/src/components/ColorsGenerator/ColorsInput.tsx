'use client';

import { useEffect, useState } from 'react';
import { Input, SegmentedControl, Switch, TextInput } from '@mantine/core';
import { isColorName, isVirtualBackingName } from '@/preview';
import { ColorField } from './ColorField';
import { OUTPUT_FORMATS, type OutputFormat } from './params';
import classes from './ColorsGenerator.module.css';

interface ColorsInputProps {
  color: string;
  onColorChange: (value: string) => void;
  name: string;
  nameOverride: string | null;
  onNameChange: (value: string | null) => void;
  withName: boolean;
  takenNames?: Set<string>;
  onNameValidChange?: (valid: boolean) => void;
}

export function ColorsInput({
  color,
  onColorChange,
  name,
  nameOverride,
  onNameChange,
  withName,
  takenNames,
  onNameValidChange,
}: ColorsInputProps) {
  const [nameDraft, setNameDraft] = useState(name);

  useEffect(() => {
    setNameDraft(name);
  }, [name]);

  const nameError =
    nameDraft === ''
      ? null
      : !isColorName(nameDraft)
        ? 'Use lowercase letters, numbers and dashes, starting with a letter'
        : isVirtualBackingName(nameDraft)
          ? 'Names ending with -light or -dark are reserved for dark color scheme shades'
          : takenNames?.has(nameDraft)
            ? 'This name is already used by another theme color'
            : null;
  const nameValid = nameError === null;

  useEffect(() => {
    onNameValidChange?.(nameValid);
  }, [nameValid, onNameValidChange]);

  return (
    <div className={classes.column}>
      <ColorField
        label="Base color"
        description="This color is used as is in the generated palette"
        value={color}
        onChange={onColorChange}
      />

      {withName && (
        <TextInput
          label="Color name"
          description="Key of the color in theme.colors, used in color props and CSS variables"
          value={nameDraft}
          error={nameError}
          onChange={(event) => {
            const next = event.currentTarget.value.trim().toLowerCase();
            setNameDraft(next);
            if (next === '') {
              onNameChange(null);
            } else if (isColorName(next) && !isVirtualBackingName(next) && !takenNames?.has(next)) {
              onNameChange(next);
            }
          }}
          onBlur={() => {
            if (nameDraft === '' && nameOverride === null) {
              setNameDraft(name);
            }
          }}
        />
      )}
    </div>
  );
}

interface OutputControlsProps {
  format: OutputFormat;
  onFormatChange: (value: OutputFormat) => void;
  displayInfo: boolean;
  onDisplayInfoChange: (value: boolean) => void;
}

export function OutputControls({
  format,
  onFormatChange,
  displayInfo,
  onDisplayInfoChange,
}: OutputControlsProps) {
  return (
    <div className={classes.column}>
      <div>
        <Input.Label>Output format</Input.Label>
        <SegmentedControl
          fullWidth
          value={format}
          onChange={(value) => onFormatChange(value as OutputFormat)}
          data={OUTPUT_FORMATS.map((item) => ({ label: item, value: item }))}
        />
      </div>

      <Switch
        label="Display colors info"
        description="Show the shade index and text contrast on each swatch"
        checked={displayInfo}
        onChange={(event) => onDisplayInfoChange(event.currentTarget.checked)}
        classNames={{ label: classes.label }}
      />
    </div>
  );
}
