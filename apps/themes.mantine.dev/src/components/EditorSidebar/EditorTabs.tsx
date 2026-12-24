import { IconAdjustments, IconCode } from '@tabler/icons-react';
import { Tabs } from '@mantine/core';
import classes from './EditorTabs.module.css';

export function EditorTabs({
  children,
  code,
}: {
  children: React.ReactNode;
  code: React.ReactNode;
}) {
  return (
    <Tabs
      color="monochrome"
      defaultValue="editor"
      keepMounted={false}
      classNames={{
        root: classes.tabs,
        list: classes.tabsList,
        tab: classes.tab,
        tabSection: classes.tabSection,
        tabLabel: classes.tabLabel,
        panel: classes.tabsPanel,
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
      <Tabs.Panel value="editor">{children}</Tabs.Panel>
      <Tabs.Panel value="code">{code}</Tabs.Panel>
    </Tabs>
  );
}
