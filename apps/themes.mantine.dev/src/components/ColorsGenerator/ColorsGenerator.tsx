'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { IconAdjustments, IconCheck, IconCode, IconCopy, IconPalette } from '@tabler/icons-react';
import {
  Button,
  Divider,
  ScrollArea,
  Stack,
  Switch,
  Tabs,
  Text,
  useMantineColorScheme,
} from '@mantine/core';
import { useClipboard, useHotkeys, useLocalStorage } from '@mantine/hooks';
import { readSharedValues } from '@/hooks/preset-storage';
import {
  type ColorPreset,
  type CustomColor,
  DEFAULT_COLOR_OPTIONS,
  suggestColorName,
  toGenerateColorsOptions,
} from '@/preview';
import { AppHeader } from '../AppHeader';
import { CodeOutput } from './CodeOutput';
import { ColorField } from './ColorField';
import { ColorsInput, OutputControls } from './ColorsInput';
import { ComponentsPreview } from './ComponentsPreview';
import { OptionsControls } from './OptionsControls';
import { buildGeneratorPalette } from './palette';
import { DEFAULT_NAME, type GeneratorState, toGeneratorResult, useGeneratorParams } from './params';
import { Presets } from './Presets';
import { ShadesList } from './ShadesList';
import { getThemeEditorUrl } from './theme-editor-url';
import classes from './ColorsGenerator.module.css';

const EMPTY_NAMES = new Set<string>();

function ThemeEditorLink({ color }: { color: CustomColor }) {
  const [saved, setSaved] = useState<CustomColor[]>([]);
  useEffect(() => {
    setSaved(readSharedValues().customColors ?? []);
  }, []);

  return (
    <Button
      variant="default"
      component={Link}
      href={getThemeEditorUrl(color, saved)}
      leftSection={<IconPalette size={18} stroke={1.5} />}
    >
      Use in theme editor
    </Button>
  );
}

export function useSuggestedName(color: string, takenNames: Set<string> = EMPTY_NAMES) {
  const [suggestion, setSuggestion] = useState<{ color: string; name: string } | null>(null);

  useEffect(() => {
    let active = true;
    suggestColorName(color, takenNames).then(
      (result) => active && result && setSuggestion({ color, name: result.name })
    );
    return () => {
      active = false;
    };
  }, [color, takenNames]);

  return suggestion?.name ?? DEFAULT_NAME;
}

export interface GeneratorContentProps {
  state: GeneratorState;
  onChange: (update: Partial<GeneratorState>) => void;
  /** Resolved color name, used in the preview and generated code */
  name: string;
  /** `page` shows the name input, Copy URL and theme editor buttons and code output, `overlay` hides them */
  mode: 'page' | 'overlay';
  /** Names that cannot be used for the color, the name input is displayed in `overlay` mode when set */
  takenNames?: Set<string>;
  /** Keeps the current color name when a preset is selected */
  keepNameOnPreset?: boolean;
  /** Called when the name typed in the name input becomes valid or invalid */
  onNameValidChange?: (valid: boolean) => void;
}

export function GeneratorContent({
  state,
  onChange,
  name,
  mode,
  takenNames,
  keepNameOnPreset,
  onNameValidChange,
}: GeneratorContentProps) {
  const clipboard = useClipboard();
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

  const result = toGeneratorResult(state);

  const applyPreset = (preset: ColorPreset) =>
    onChange({
      color: preset.color,
      darkColor: preset.darkColor ?? null,
      ...(!keepNameOnPreset && { name: null }),
      virtual: Boolean(preset.dark),
      light: { ...DEFAULT_COLOR_OPTIONS, ...preset.light },
      dark: { ...DEFAULT_COLOR_OPTIONS, ...preset.dark },
    });

  const editor = (
    <div className={classes.editorInner}>
      <Presets state={state} onSelect={applyPreset} />
      <Divider />

      <ColorsInput
        color={state.color}
        onColorChange={(color) => onChange({ color })}
        name={name}
        nameOverride={state.name}
        onNameChange={(value) => onChange({ name: value })}
        withName={mode === 'page' || Boolean(takenNames)}
        takenNames={takenNames}
        onNameValidChange={onNameValidChange}
      />
      <Divider />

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
      </div>

      {state.virtual && (
        <>
          <Divider />
          <ColorField
            label="Dark color scheme base color"
            description="Used as is in the dark color scheme palette, for example a lighter tint of the light base color"
            value={darkColor}
            onChange={(value) => onChange({ darkColor: value })}
          />
          <OptionsControls
            title="Dark color scheme shades"
            values={state.dark}
            resolvedShade={dark?.baseColorIndex ?? 7}
            onChange={(update) => onChange({ dark: { ...state.dark, ...update } })}
          />
        </>
      )}
      <Divider />

      <OutputControls
        format={state.format}
        onFormatChange={(format) => onChange({ format })}
        displayInfo={displayInfo}
        onDisplayInfoChange={setDisplayInfo}
      />

      {mode === 'page' && (
        <>
          <Divider />
          <Stack gap="xs">
            <Button
              variant="default"
              leftSection={clipboard.copied ? <IconCheck size={18} /> : <IconCopy size={18} />}
              onClick={() => clipboard.copy(window.location.href)}
            >
              {clipboard.copied ? 'Copied' : 'Copy URL'}
            </Button>
            {result && <ThemeEditorLink color={{ name, ...result }} />}
          </Stack>
        </>
      )}
    </div>
  );

  const preview = light && (
    <div className={classes.contentInner}>
      <section className={classes.schemeShades}>
        <div>
          <Text component="h2" size="xl" className={classes.sectionLabel} mb="sm">
            {dark ? 'Light color scheme shades' : 'Shades'}
          </Text>
          <ShadesList palette={light} displayInfo={displayInfo} />
        </div>
        {dark && (
          <div>
            <Text component="h2" size="xl" className={classes.sectionLabel} mb="sm">
              Dark color scheme shades
            </Text>
            <ShadesList palette={dark} displayInfo={displayInfo} />
          </div>
        )}
      </section>

      <ComponentsPreview name={name} light={light} dark={dark} />
    </div>
  );

  if (mode === 'overlay') {
    return (
      <div className={classes.main} data-mode="overlay">
        <aside className={classes.editor} aria-label="Colors settings">
          <ScrollArea h="100%" scrollbarSize={4}>
            {editor}
          </ScrollArea>
        </aside>
        <div className={classes.content}>
          <ScrollArea h="100%">{preview}</ScrollArea>
        </div>
      </div>
    );
  }

  return (
    <main className={classes.main} data-mode="page">
      <aside className={classes.editor} aria-label="Colors settings">
        <Tabs
          color="monochrome"
          defaultValue="editor"
          keepMounted={false}
          classNames={{
            root: classes.sidebarTabs,
            list: classes.sidebarTabsList,
            tab: classes.sidebarTab,
            tabSection: classes.sidebarTabSection,
            tabLabel: classes.sidebarTabLabel,
            panel: classes.sidebarPanel,
          }}
        >
          <Tabs.List grow>
            <Tabs.Tab value="editor" leftSection={<IconAdjustments size={20} stroke={1.5} />}>
              Editor
            </Tabs.Tab>
            <Tabs.Tab value="code" leftSection={<IconCode size={20} stroke={1.5} />}>
              Code
            </Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="editor">
            <ScrollArea h="100%" scrollbarSize={4}>
              {editor}
            </ScrollArea>
          </Tabs.Panel>

          <Tabs.Panel value="code">
            {light && <CodeOutput name={name} light={light} dark={dark} />}
          </Tabs.Panel>
        </Tabs>
      </aside>

      <div className={classes.content}>{preview}</div>
    </main>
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
      <AppHeader current="colors" />
      <Suspense>
        <GeneratorPage />
      </Suspense>
    </>
  );
}
