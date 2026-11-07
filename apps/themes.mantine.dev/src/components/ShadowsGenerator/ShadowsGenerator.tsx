'use client';

import { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { IconCheck, IconCopy, IconPalette } from '@tabler/icons-react';
import { Button, Divider, Group, ScrollArea, Text, useMantineColorScheme } from '@mantine/core';
import { useClipboard, useIsomorphicEffect } from '@mantine/hooks';
import {
  createShadows,
  getShadowColorValue,
  serializeThemeParams,
  SHADOW_DEFAULTS,
  type ShadowColor,
  type ShadowSettings,
  toShadowOverrides,
} from '@/preview';
import { AppHeader } from '../AppHeader';
import { useShadowsParams } from './params';
import { isShadowPresetActive, SHADOW_PRESETS, type ShadowPreset } from './shadow-presets';
import { ColorControls, GeneratorControls } from './ShadowControls';
import { ShadowPresets } from './ShadowPresets';
import { ShadowsCode } from './ShadowsCode';
import { ShadowsPreview } from './ShadowsPreview';
import { ShadowSurfaces } from './ShadowSurfaces';
import classes from './ShadowsGenerator.module.css';

export interface ShadowsEditorContentProps {
  state: ShadowSettings;
  onChange: (update: Partial<ShadowSettings>) => void;

  /** `page` shows the title, share controls and code output, `overlay` hides them */
  mode: 'page' | 'overlay';

  /** Resolves shadow color to a CSS color used in the preview, CSS variables of the page theme are used by default */
  getColorValue?: (color: ShadowColor) => string;

  /** Presets displayed before the built-in ones */
  extraPresets?: ShadowPreset[];
}

export function ShadowsEditorContent({
  state,
  onChange,
  mode,
  getColorValue = getShadowColorValue,
  extraPresets = [],
}: ShadowsEditorContentProps) {
  const clipboard = useClipboard();
  const shadows = useMemo(
    () => createShadows(state, getColorValue(state.color)),
    [state, getColorValue]
  );
  const presets = useMemo(() => [...extraPresets, ...SHADOW_PRESETS], [extraPresets]);
  const [baseColor, setBaseColor] = useState<ShadowColor>(() =>
    presets.find((preset) => isShadowPresetActive(preset, state))?.settings.color
      ? SHADOW_DEFAULTS.color
      : state.color
  );
  const Root = mode === 'page' ? 'main' : 'div';

  const preview = (
    <div className={classes.contentInner}>
      <ShadowSurfaces shadows={shadows} />

      <section>
        <Text size="sm" className={classes.sectionLabel} mb="sm">
          Components preview
        </Text>
        <ShadowsPreview shadows={shadows} />
      </section>

      {mode === 'page' && <ShadowsCode settings={state} />}
    </div>
  );

  return (
    <Root className={classes.main} data-mode={mode}>
      <aside className={classes.editor} aria-label="Shadows settings">
        <ScrollArea h="100%">
          <div className={classes.editorInner}>
            <ShadowPresets
              presets={presets}
              state={state}
              baseColor={baseColor}
              getColorValue={getColorValue}
              onSelect={(settings) => onChange(settings)}
            />
            <Divider />
            <ColorControls
              state={state}
              onChange={(update) => {
                if (update.color) {
                  setBaseColor(update.color);
                }
                onChange(update);
              }}
            />
            <GeneratorControls state={state} onChange={onChange} />

            {mode === 'page' && (
              <>
                <Divider />
                <Group gap="xs" grow>
                  <Button
                    variant="default"
                    leftSection={
                      clipboard.copied ? <IconCheck size={18} /> : <IconCopy size={18} />
                    }
                    onClick={() => clipboard.copy(window.location.href)}
                  >
                    {clipboard.copied ? 'Copied' : 'Copy URL'}
                  </Button>
                  <Button
                    variant="default"
                    component={Link}
                    href={serializeThemeParams('/', toShadowOverrides(state))}
                    leftSection={<IconPalette size={18} stroke={1.5} />}
                  >
                    Use in theme editor
                  </Button>
                </Group>
              </>
            )}
          </div>
        </ScrollArea>
      </aside>

      <div className={classes.content}>
        {mode === 'overlay' ? <ScrollArea h="100%">{preview}</ScrollArea> : preview}
      </div>
    </Root>
  );
}

function ShadowsPage() {
  const { state, update } = useShadowsParams();
  return <ShadowsEditorContent state={state} onChange={update} mode="page" />;
}

export function ShadowsGenerator() {
  const { setColorScheme } = useMantineColorScheme();

  useIsomorphicEffect(() => {
    setColorScheme('light');
  }, []);

  return (
    <>
      <AppHeader current="shadows" withColorSchemeControl={false} />
      <Suspense>
        <ShadowsPage />
      </Suspense>
    </>
  );
}
