'use client';

import { Suspense, useState } from 'react';
import { ScrollArea, SegmentedControl, Stack, UnstyledButton } from '@mantine/core';
import { EditorTabs } from '../EditorSidebar/EditorTabs';
import { SidebarSection } from '../EditorSidebar/SidebarSection';
import { Shell } from '../Shell';
import { presets } from './configuration';
import { Dimension, Inspector } from './Inspector';
import { LayoutCode } from './LayoutCode';
import { useLayoutParams } from './params';
import { PresetDiagram } from './PresetDiagram';
import { PreviewCanvas } from './PreviewCanvas';
import tiles from '../PresetTiles/PresetTiles.module.css';
import classes from './Designer.module.css';

function Designer() {
  const { config, setConfig } = useLayoutParams();
  const [revision, setRevision] = useState(0);
  const sidebar = (
    <ScrollArea h="100%" scrollbarSize={4}>
      <Stack p="md" pb={80} gap="lg">
        <SidebarSection title="Presets">
          <div className={tiles.grid}>
            {Object.entries(presets).map(([name, settings]) => {
              const active = JSON.stringify(config) === JSON.stringify(settings);
              return (
                <UnstyledButton
                  key={name}
                  className={tiles.tile}
                  aria-pressed={active}
                  onClick={() => {
                    setConfig(settings);
                    setRevision((current) => current + 1);
                  }}
                >
                  <span className={`${tiles.stage} ${classes.diagramStage}`}>
                    <PresetDiagram config={settings} />
                  </span>
                  <span className={tiles.name}>{name}</span>
                </UnstyledButton>
              );
            })}
          </div>
        </SidebarSection>
        <SidebarSection title="Layout">
          <SegmentedControl
            fullWidth
            aria-label="Layout"
            value={config.layout}
            data={[
              { label: 'Default', value: 'default' },
              { label: 'Alternate', value: 'alt' },
            ]}
            onChange={(layout) => setConfig({ ...config, layout: layout as 'default' | 'alt' })}
          />
          <Dimension
            label="Main padding"
            min={0}
            max={64}
            value={config.main.padding}
            onChange={(padding) => setConfig({ ...config, main: { padding } })}
          />
        </SidebarSection>
        <Inspector config={config} onChange={setConfig} />
      </Stack>
    </ScrollArea>
  );
  return (
    <Shell
      current="app-shell"
      sidebar={<EditorTabs code={<LayoutCode config={config} />}>{sidebar}</EditorTabs>}
    >
      <PreviewCanvas config={config} revision={revision} />
    </Shell>
  );
}

export function AppShellDesigner() {
  return (
    <Suspense>
      <Designer />
    </Suspense>
  );
}
