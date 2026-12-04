'use client';

import { Select, TableOfContents, Text } from '@mantine/core';
import { useScrollSpy } from '@mantine/hooks';
import { SECTIONS, sectionId } from '../types';
import classes from './SettingsToc.module.css';

const SPY_OPTIONS = {
  selector: '[data-settings-heading]',
  getDepth: () => 1,
  offset: 120,
};

const scrollToSection = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

export function SettingsToc() {
  return (
    <nav aria-label="Settings sections" className={classes.desktop}>
      <Text size="xs" fw={600} mb="xs">
        On this page
      </Text>
      <TableOfContents
        variant="rail"
        scrollSpyOptions={SPY_OPTIONS}
        initialData={SECTIONS.map((section) => ({
          depth: 1,
          value: section.label,
          id: sectionId(section.id),
        }))}
        getControlProps={({ data }) => ({
          onClick: () => scrollToSection(data.id),
          children: data.value,
        })}
      />
    </nav>
  );
}

export function SettingsTocSelect() {
  const spy = useScrollSpy(SPY_OPTIONS);
  const active = spy.data[spy.active]?.id ?? sectionId(SECTIONS[0].id);

  return (
    <div className={classes.mobile}>
      <Select
        aria-label="Jump to section"
        data={SECTIONS.map((section) => ({ value: sectionId(section.id), label: section.label }))}
        value={active}
        onChange={(value) => value && scrollToSection(value)}
        allowDeselect={false}
        comboboxProps={{ floatingStrategy: 'fixed' }}
      />
    </div>
  );
}
