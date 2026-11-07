'use client';

import { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { IconCheck, IconCopy, IconPalette } from '@tabler/icons-react';
import { Button, Group, Text, Title, useMantineColorScheme } from '@mantine/core';
import { useClipboard, useHotkeys } from '@mantine/hooks';
import {
  createShadows,
  getCustomSizes,
  getShadowColorValue,
  serializeThemeParams,
  type ShadowColor,
  type ShadowSettings,
  type ShadowSize,
  toShadowOverrides,
} from '@/preview';
import { AppHeader } from '../AppHeader';
import { LayersEditor } from './LayersEditor';
import { useShadowsParams } from './params';
import { SHADOW_PRESETS, type ShadowPreset } from './shadow-presets';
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
  const [size, setSize] = useState<ShadowSize>('md');
  const clipboard = useClipboard();
  const shadows = useMemo(
    () => createShadows(state, getColorValue(state.color)),
    [state, getColorValue]
  );
  const customSizes = getCustomSizes(state);
  const presets = useMemo(() => [...extraPresets, ...SHADOW_PRESETS], [extraPresets]);
  const Root = mode === 'page' ? 'main' : 'div';

  return (
    <Root className={classes.main} data-mode={mode}>
      {mode === 'page' && (
        <>
          <Title order={1} className={classes.title}>
            Mantine shadows generator
          </Title>
          <Text size="sm" className={classes.description}>
            Generate theme.shadows from a few settings, then fine-tune the layers of any size by
            hand. Every change is stored in the URL, copy it to share the shadows or to continue
            later.
          </Text>
        </>
      )}

      <div className={classes.top}>
        <div className={classes.stage}>
          <ShadowSurfaces
            shadows={shadows}
            customSizes={customSizes}
            selected={size}
            onSelect={setSize}
          />
        </div>

        <div className={classes.column}>
          <ColorControls state={state} onChange={onChange} />
          <GeneratorControls state={state} onChange={onChange} />

          {mode === 'page' && (
            <Group gap="xs" grow>
              <Button
                variant="default"
                leftSection={clipboard.copied ? <IconCheck size={18} /> : <IconCopy size={18} />}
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
          )}
        </div>
      </div>

      <section className={classes.section}>
        <ShadowPresets
          presets={presets}
          state={state}
          getColorValue={getColorValue}
          onSelect={(settings) => onChange(settings)}
        />
      </section>

      <section className={classes.section}>
        <Text size="sm" className={classes.sectionLabel} mb="sm">
          Layers
        </Text>
        <LayersEditor
          state={state}
          onChange={onChange}
          size={size}
          onSizeChange={setSize}
          color={getShadowColorValue(state.color)}
        />
      </section>

      <section className={classes.section}>
        <Text size="sm" className={classes.sectionLabel} mb="sm">
          Components preview
        </Text>
        <ShadowsPreview shadows={shadows} />
      </section>

      {mode === 'page' && (
        <section className={classes.section}>
          <ShadowsCode settings={state} />
        </section>
      )}
    </Root>
  );
}

function ShadowsPage() {
  const { state, update } = useShadowsParams();
  return <ShadowsEditorContent state={state} onChange={update} mode="page" />;
}

export function ShadowsGenerator() {
  const { toggleColorScheme } = useMantineColorScheme();
  useHotkeys([['mod + J', toggleColorScheme]]);

  return (
    <>
      <AppHeader current="shadows" />
      <Suspense>
        <ShadowsPage />
      </Suspense>
    </>
  );
}
