'use client';

import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { IconColorSwatch } from '@tabler/icons-react';
import { Button, ColorPicker, ColorSwatch, Stack, Text, TextInput } from '@mantine/core';
import {
  type ColorOptions,
  type CustomColor,
  isBaseColor,
  isColorName,
  isHexColor,
  isVirtualBackingName,
  suggestColorName,
  toHexColor,
} from '@/preview';
import { ColorsGeneratorModal, type GeneratorResult } from '../ColorsGenerator';
import { EditorDrawer, EditorDrawerFooter } from '../EditorDrawer';
import classes from './ColorEditor.module.css';

type ShadeOverrides = Pick<GeneratorResult, 'light' | 'dark' | 'darkValue'>;

function Shades({ shades }: { shades: string[] }) {
  return (
    <div className={classes.shades}>
      {shades.map((shade, index) => (
        <div key={index} className={classes.shade}>
          <ColorSwatch color={shade} radius="sm" className={classes.swatch} />
          <Text size="xs">{index}</Text>
        </div>
      ))}
    </div>
  );
}

interface ColorEditorContentProps {
  initialValue: string;
  initialName?: string;
  initialOptions?: ShadeOverrides;
  withName: boolean;
  takenNames: Set<string>;
  submitLabel: string;
  getShades: (value: string, options?: ColorOptions | null) => string[] | null;
  onValueChange: (value: GeneratorResult) => void;
  onSubmit: (result: CustomColor) => void;
  onClose: () => void;
  generatorOpened: boolean;
  onGeneratorOpenedChange: (opened: boolean) => void;
}

function ColorEditorContent({
  initialValue,
  initialName,
  initialOptions,
  withName,
  takenNames,
  submitLabel,
  getShades,
  onValueChange,
  onSubmit,
  onClose,
  generatorOpened,
  onGeneratorOpenedChange,
}: ColorEditorContentProps) {
  const [value, setValue] = useState(initialValue);
  const [input, setInput] = useState(initialValue);
  const [options, setOptions] = useState<ShadeOverrides>(initialOptions ?? {});
  const [name, setName] = useState(initialName ?? '');
  const [nameTouched, setNameTouched] = useState(Boolean(initialName));
  const deferredValue = useDeferredValue(value);
  const lightShades = useMemo(
    () => getShades(deferredValue, options.light),
    [deferredValue, getShades, options.light]
  );
  const darkShades = useMemo(
    () => (options.dark ? getShades(options.darkValue ?? deferredValue, options.dark) : null),
    [deferredValue, getShades, options.dark, options.darkValue]
  );
  const customOptions = Boolean(options.light || options.dark);

  useEffect(() => {
    onValueChange({ value: deferredValue, ...options });
  }, [deferredValue, options, onValueChange]);

  useEffect(() => {
    if (!withName || nameTouched) {
      return undefined;
    }

    let active = true;
    suggestColorName(deferredValue, takenNames).then(
      (suggestion) => active && suggestion && setName(suggestion.name)
    );
    return () => {
      active = false;
    };
  }, [deferredValue, nameTouched, takenNames, withName]);

  const nameError = !withName
    ? null
    : !isColorName(name)
      ? 'Use lowercase letters, numbers and dashes, starting with a letter'
      : isVirtualBackingName(name)
        ? 'Names ending with -light or -dark are reserved for dark color scheme shades'
        : takenNames.has(name)
          ? 'This name is already used by another theme color'
          : null;
  const visibleNameError = nameTouched || name !== '' ? nameError : null;
  const inputError = isBaseColor(input) ? null : 'Enter a hex or oklch color';
  const darkValueError =
    options.darkValue === undefined || isBaseColor(options.darkValue)
      ? null
      : 'Dark color scheme base color must be a hex or oklch color';

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!nameError && !inputError && !darkValueError) {
          onSubmit({ name, value, ...options });
        }
      }}
    >
      <Stack gap="md">
        <ColorPicker
          fullWidth
          format="hex"
          saturationLabel="Saturation and brightness"
          hueLabel="Hue"
          value={isHexColor(value) ? value : toHexColor(value)}
          onChange={(next) => {
            setValue(next);
            setInput(next);
          }}
        />
        <TextInput
          label="Color"
          description="Hex or oklch value"
          value={input}
          error={inputError}
          leftSection={<ColorSwatch color={value} size={18} />}
          onChange={(event) => {
            const next = event.currentTarget.value.trim();
            setInput(next);
            if (isBaseColor(next)) {
              setValue(next);
            }
          }}
        />
        {withName && (
          <TextInput
            label="Name"
            description="Key of the color in the theme, used in color props and CSS variables"
            value={name}
            error={visibleNameError}
            onChange={(event) => {
              setNameTouched(true);
              setName(event.currentTarget.value.trim().toLowerCase());
            }}
          />
        )}
        <Button
          variant="default"
          leftSection={<IconColorSwatch size={18} stroke={1.5} />}
          onClick={() => onGeneratorOpenedChange(true)}
        >
          {customOptions ? 'Edit shades in colors generator' : 'Open colors generator'}
        </Button>
        {lightShades && (
          <div>
            <div className={classes.shadesHead}>
              <Text size="sm" className={classes.label}>
                {darkShades ? 'Light color scheme shades' : 'Generated shades'}
              </Text>
              {customOptions && (
                <Button variant="default" size="compact-xs" onClick={() => setOptions({})}>
                  Reset
                </Button>
              )}
            </div>
            <Shades shades={lightShades} />
          </div>
        )}
        {darkShades && (
          <div>
            <Text size="sm" className={classes.label}>
              Dark color scheme shades
            </Text>
            <Shades shades={darkShades} />
          </div>
        )}
        {darkValueError && (
          <Text size="sm" c="red">
            {darkValueError}
          </Text>
        )}
        <EditorDrawerFooter>
          <Button variant="default" onClick={onClose}>
            Discard
          </Button>
          <Button type="submit" disabled={Boolean(nameError || inputError || darkValueError)}>
            {submitLabel}
          </Button>
        </EditorDrawerFooter>
      </Stack>

      <ColorsGeneratorModal
        opened={generatorOpened}
        name={withName && isColorName(name) ? name : (initialName ?? 'brand')}
        initial={{ value, ...options }}
        submitLabel="Use these shades"
        onSubmit={(result) => {
          setValue(result.value);
          setInput(result.value);
          setOptions({ light: result.light, dark: result.dark, darkValue: result.darkValue });
          onGeneratorOpenedChange(false);
        }}
        onClose={() => onGeneratorOpenedChange(false)}
      />
    </form>
  );
}

interface ColorEditorProps extends Omit<
  ColorEditorContentProps,
  'onClose' | 'generatorOpened' | 'onGeneratorOpenedChange'
> {
  opened: boolean;
  title: string;
  onClose: () => void;
  onExitTransitionEnd: () => void;
}

export function ColorEditor({
  opened,
  title,
  onClose,
  onExitTransitionEnd,
  ...others
}: ColorEditorProps) {
  const [generatorOpened, setGeneratorOpened] = useState(false);

  return (
    <EditorDrawer
      opened={opened}
      title={title}
      closeOnEscape={!generatorOpened}
      onClose={onClose}
      onExitTransitionEnd={() => {
        setGeneratorOpened(false);
        onExitTransitionEnd();
      }}
    >
      <ColorEditorContent
        {...others}
        onClose={onClose}
        generatorOpened={generatorOpened}
        onGeneratorOpenedChange={setGeneratorOpened}
      />
    </EditorDrawer>
  );
}
