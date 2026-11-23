'use client';

import { Divider, ScrollArea, Select, SimpleGrid, Tabs } from '@mantine/core';
import { upperFirst } from '@mantine/hooks';
import { useEditorParams } from '@/hooks/use-editor-params';
import {
  FONT_WEIGHTS,
  HEADING_WRAPS,
  type PresetThemeInfo,
  type ScaleGroup,
  type ThemeOverrides,
} from '@/preview';
import { FontPicker } from '../FontPicker';
import { ColorsPanel } from './ColorsPanel';
import { ScaleControl } from './controls';
import { ShadowsControl } from './ShadowsControl';
import { SidebarSection } from './SidebarSection';
import classes from './EditorSidebar.module.css';

interface EditorSidebarProps {
  info: PresetThemeInfo | null;
}

export function EditorSidebar({ info }: EditorSidebarProps) {
  const { overrides, setParams } = useEditorParams();

  const scale = (group: ScaleGroup, label?: string) => (
    <ScaleControl
      group={group}
      label={label}
      base={info?.scales[group] ?? []}
      percent={overrides[group]}
      values={overrides[`${group}Values`]}
      onChange={({ percent, values }) =>
        setParams({ [group]: percent, [`${group}Values`]: values } as Partial<ThemeOverrides>)
      }
    />
  );

  const weightSelect = (
    label: string,
    key: 'fontWeightRegular' | 'fontWeightMedium' | 'fontWeightBold' | 'headingsWeight',
    fallback: number | undefined
  ) => (
    <Select
      label={label}
      data={FONT_WEIGHTS}
      value={String(overrides[key] ?? fallback ?? '')}
      onChange={(value) => setParams({ [key]: value ? Number(value) : null })}
      allowDeselect={false}
      comboboxProps={{ withinPortal: false }}
    />
  );

  return (
    <Tabs
      defaultValue="colors"
      variant="pills"
      classNames={{
        root: classes.root,
        list: classes.categories,
        tab: classes.category,
        panel: classes.categoryPanel,
      }}
    >
      <Tabs.List grow aria-label="Theme settings">
        <Tabs.Tab value="colors">Colors</Tabs.Tab>
        <Tabs.Tab value="typography">Typography</Tabs.Tab>
        <Tabs.Tab value="layout">Layout</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="colors">
        <ScrollArea className={classes.scrollArea} scrollbarSize={4}>
          <div className={classes.content}>
            <ColorsPanel info={info} overrides={overrides} setParams={setParams} />
          </div>
        </ScrollArea>
      </Tabs.Panel>
      <Tabs.Panel value="typography">
        <ScrollArea className={classes.scrollArea} scrollbarSize={4}>
          <div className={classes.content}>
            <SidebarSection title="Fonts">
              <FontPicker
                label="Body font"
                defaultFamily={info?.fonts.body ?? ''}
                value={overrides.font}
                onChange={(font) => setParams({ font })}
              />
              <FontPicker
                label="Monospace font"
                defaultFamily={info?.fonts.mono ?? ''}
                defaultFilter="mono"
                value={overrides.monoFont}
                onChange={(monoFont) => setParams({ monoFont })}
              />
              <SimpleGrid cols={3} spacing="xs">
                {weightSelect('Regular', 'fontWeightRegular', info?.fontWeights.regular)}
                {weightSelect('Medium', 'fontWeightMedium', info?.fontWeights.medium)}
                {weightSelect('Bold', 'fontWeightBold', info?.fontWeights.bold)}
              </SimpleGrid>
            </SidebarSection>
            <SidebarSection title="Text scale">
              {scale('fontSizes')}
              <Divider />
              {scale('lineHeights')}
            </SidebarSection>
            <SidebarSection title="Headings">
              <FontPicker
                label="Headings font"
                defaultFamily={info?.fonts.headings ?? ''}
                value={overrides.headingsFont}
                onChange={(headingsFont) => setParams({ headingsFont })}
              />
              <SimpleGrid cols={2} spacing="xs">
                {weightSelect('Headings weight', 'headingsWeight', info?.headingsWeight)}
                <Select
                  label="Text wrap"
                  data={HEADING_WRAPS.map((value) => ({ value, label: upperFirst(value) }))}
                  value={overrides.headingsWrap ?? info?.headingsWrap ?? 'wrap'}
                  onChange={(value) =>
                    setParams({ headingsWrap: value as ThemeOverrides['headingsWrap'] })
                  }
                  allowDeselect={false}
                  comboboxProps={{ withinPortal: false }}
                />
              </SimpleGrid>
              <Divider />
              {scale('headingSizes')}
              <Divider />
              {scale('headingLineHeights')}
            </SidebarSection>
          </div>
        </ScrollArea>
      </Tabs.Panel>
      <Tabs.Panel value="layout">
        <ScrollArea className={classes.scrollArea} scrollbarSize={4}>
          <div className={classes.content}>
            <SidebarSection title="Spacing">{scale('spacing', 'Spacing scale')}</SidebarSection>
            <SidebarSection title="Radius">
              {scale('radius', 'Radius scale')}
              <Select
                label="Default radius"
                data={info?.scales.radius.map((item) => item.key) ?? []}
                value={overrides.defaultRadius ?? (info?.defaultRadius || null)}
                onChange={(defaultRadius) => setParams({ defaultRadius })}
                allowDeselect={false}
                comboboxProps={{ withinPortal: false }}
              />
            </SidebarSection>
            <SidebarSection title="Shadows">
              <ShadowsControl info={info} overrides={overrides} setParams={setParams} />
            </SidebarSection>
          </div>
        </ScrollArea>
      </Tabs.Panel>
    </Tabs>
  );
}
