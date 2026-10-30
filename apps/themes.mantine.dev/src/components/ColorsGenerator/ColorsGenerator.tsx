'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { Switch, Text, Title, useMantineColorScheme } from '@mantine/core';
import { useHotkeys, useLocalStorage } from '@mantine/hooks';
import { DEFAULT_COLOR_OPTIONS, suggestColorName, toGenerateColorsOptions } from '@/preview';
import { ToolHeader } from '../ToolHeader';
import { CodeOutput } from './CodeOutput';
import type { ColorPreset } from './color-presets';
import { ColorField } from './ColorField';
import { ColorsInput } from './ColorsInput';
import { ComponentsPreview } from './ComponentsPreview';
import { OptionsControls } from './OptionsControls';
import { buildGeneratorPalette } from './palette';
import { DEFAULT_NAME, type GeneratorState, useGeneratorParams } from './params';
import { Presets } from './Presets';
import { ShadesList } from './ShadesList';
import classes from './ColorsGenerator.module.css';

const EMPTY_NAMES = new Set<string>();

function useSuggestedName(color: string) {
  const [suggestion, setSuggestion] = useState<{ color: string; name: string } | null>(null);

  useEffect(() => {
    let active = true;
    suggestColorName(color, EMPTY_NAMES).then(
      (result) => active && result && setSuggestion({ color, name: result.name })
    );
    return () => {
      active = false;
    };
  }, [color]);

  return suggestion?.name ?? DEFAULT_NAME;
}

export interface GeneratorContentProps {
  state: GeneratorState;
  onChange: (update: Partial<GeneratorState>) => void;
  /** Resolved color name, used in the preview and generated code */
  name: string;
  /** `page` shows the name input, Copy URL button and code output, `overlay` hides them */
  mode: 'page' | 'overlay';
}

export function GeneratorContent({ state, onChange, name, mode }: GeneratorContentProps) {
  const [displayInfo, setDisplayInfo] = useLocalStorage({
    key: 'colors-generator-display-info',
    defaultValue: true,
    getInitialValueInEffect: true,
  });

  const light = useMemo(
    () => buildGeneratorPalette(state.color, toGenerateColorsOptions(state.light), state.format),
    [state.color, state.format, state.light]
  );
  const darkColor = state.darkColor ?? state.color;
  const dark = useMemo(
    () =>
      state.virtual
        ? buildGeneratorPalette(darkColor, toGenerateColorsOptions(state.dark), state.format)
        : null,
    [darkColor, state.format, state.virtual, state.dark]
  );

  const applyPreset = (preset: ColorPreset) =>
    onChange({
      color: preset.color,
      darkColor: preset.darkColor ?? null,
      ...(mode === 'page' && { name: null }),
      virtual: Boolean(preset.dark),
      light: { ...DEFAULT_COLOR_OPTIONS, ...preset.light },
      dark: { ...DEFAULT_COLOR_OPTIONS, ...preset.dark },
    });

  const Root = mode === 'page' ? 'main' : 'div';

  return (
    <Root className={classes.main}>
      {mode === 'page' && (
        <>
          <Title order={1} className={classes.title}>
            Mantine colors generator
          </Title>
          <Text size="sm" className={classes.description}>
            Generate 10 shades for theme.colors from a single color. The base color is kept as is,
            the other shades are built around it. Every change is stored in the URL, copy it to
            share the palette or to continue later.
          </Text>
        </>
      )}

      <div className={classes.top} data-mode={mode}>
        <ColorsInput
          color={state.color}
          onColorChange={(color) => onChange({ color })}
          name={name}
          nameOverride={state.name}
          onNameChange={(value) => onChange({ name: value })}
          format={state.format}
          onFormatChange={(format) => onChange({ format })}
          displayInfo={displayInfo}
          onDisplayInfoChange={setDisplayInfo}
          mode={mode}
        />

        <div className={classes.column}>
          <OptionsControls
            title={state.virtual ? 'Light color scheme shades' : 'Shades'}
            values={state.light}
            resolvedShade={light?.baseColorIndex ?? 6}
            onChange={(update) => onChange({ light: { ...state.light, ...update } })}
          />

          <Switch
            label="Different shades in dark color scheme"
            description="The palette is exported as a virtual color with separate light and dark shades"
            checked={state.virtual}
            onChange={(event) => onChange({ virtual: event.currentTarget.checked })}
            classNames={{ label: classes.label }}
            mt="xs"
          />

          {state.virtual && (
            <ColorField
              label="Dark color scheme base color"
              description="Used as is in the dark color scheme palette, for example a lighter tint of the light base color"
              value={darkColor}
              onChange={(value) => onChange({ darkColor: value })}
            />
          )}

          {state.virtual && (
            <OptionsControls
              title="Dark color scheme shades"
              values={state.dark}
              resolvedShade={dark?.baseColorIndex ?? 7}
              onChange={(update) => onChange({ dark: { ...state.dark, ...update } })}
            />
          )}
        </div>
      </div>

      <div className={classes.section}>
        <Presets onSelect={applyPreset} />
      </div>

      {light && (
        <>
          <div className={classes.section}>
            <div className={classes.schemeShades}>
              <div>
                {dark && (
                  <Text size="sm" className={classes.sectionLabel} mb="sm">
                    Light color scheme
                  </Text>
                )}
                <ShadesList palette={light} displayInfo={displayInfo} />
              </div>
              {dark && (
                <div>
                  <Text size="sm" className={classes.sectionLabel} mb="sm">
                    Dark color scheme
                  </Text>
                  <ShadesList palette={dark} displayInfo={displayInfo} />
                </div>
              )}
            </div>
          </div>

          <div className={classes.section}>
            <Text size="sm" className={classes.sectionLabel} mb="sm">
              Components preview
            </Text>
            <ComponentsPreview name={name} light={light} dark={dark} />
          </div>

          {mode === 'page' && (
            <div className={classes.section}>
              <CodeOutput name={name} light={light} dark={dark} />
            </div>
          )}
        </>
      )}
    </Root>
  );
}

function GeneratorPage() {
  const { state, update } = useGeneratorParams();
  const suggestedName = useSuggestedName(state.color);

  return (
    <GeneratorContent
      state={state}
      onChange={update}
      name={state.name ?? suggestedName}
      mode="page"
    />
  );
}

export function ColorsGenerator() {
  const { toggleColorScheme } = useMantineColorScheme();
  useHotkeys([['mod + J', toggleColorScheme]]);

  return (
    <>
      <ToolHeader current="colors" />
      <Suspense>
        <GeneratorPage />
      </Suspense>
    </>
  );
}
