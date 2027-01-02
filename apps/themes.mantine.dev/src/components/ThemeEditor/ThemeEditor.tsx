'use client';

import { Suspense, useState } from 'react';
import { DEFAULT_PRESET_INFO, type PresetThemeInfo } from '@/preview';
import { EditorSidebar } from '../EditorSidebar';
import { EditorTabs } from '../EditorSidebar/EditorTabs';
import { PresetPreview } from '../PresetPreview';
import { Shell } from '../Shell';
import { ThemeCode, type ThemeExportState } from '../ThemeCode';
import { PresetMemory } from './PresetMemory';
import { type ThemeDraft, ThemeDraftContext } from './ThemeDraft.context';

export function ThemeEditor() {
  const [info, setInfo] = useState<PresetThemeInfo | null>(null);
  const [exportState, setExportState] = useState<ThemeExportState | null>(null);
  const [draft, setDraft] = useState<ThemeDraft | null>(null);

  return (
    <ThemeDraftContext value={{ draft, setDraft }}>
      <Shell
        sidebar={
          <EditorTabs
            code={
              <Suspense>
                <ThemeCode exportState={exportState} />
              </Suspense>
            }
          >
            <Suspense>
              <EditorSidebar info={info ?? DEFAULT_PRESET_INFO} />
            </Suspense>
          </EditorTabs>
        }
      >
        <Suspense>
          <PresetMemory />
          <PresetPreview onReady={setInfo} onExport={setExportState} />
        </Suspense>
      </Shell>
    </ThemeDraftContext>
  );
}
