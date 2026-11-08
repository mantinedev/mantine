'use client';

import { useState } from 'react';
import { ActionBar, Button, Text } from '@mantine/core';
import { SECTIONS, type SettingsFormType } from './types';

interface SaveBarProps {
  form: SettingsFormType;
  onSave: () => void;
  onDiscard: () => void;
}

const formatList = (items: string[]) =>
  items.length <= 1
    ? items.join('')
    : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;

export function SaveBar({ form, onSave, onDiscard }: SaveBarProps) {
  const dirty = {
    details: form.useDirty('details'),
    cover: form.useDirty('cover'),
    categories: form.useDirty('categories'),
    website: form.useDirty('website'),
    team: form.useDirty('team'),
  };
  const changed = SECTIONS.filter((section) => dirty[section.id as keyof typeof dirty]).map(
    (section) => section.label
  );
  const opened = changed.length > 0;

  // The bar keeps its last text while it slides out after saving or discarding
  const [shown, setShown] = useState(changed);
  if (opened && shown.join() !== changed.join()) {
    setShown(changed);
  }
  const message = `Unsaved changes in ${formatList(shown)}`;
  const shortMessage =
    shown.length === 1 ? '1 section changed' : `${shown.length} sections changed`;

  return (
    <ActionBar
      opened={opened}
      shadow="md"
      withBorder
      aria-label="Unsaved changes"
      announcement={message}
    >
      <Text size="sm" fw={500} px="xs" truncate visibleFrom="sm">
        {message}
      </Text>
      <Text size="sm" fw={500} px="xs" hiddenFrom="sm">
        {shortMessage}
      </Text>
      <ActionBar.Divider />
      <Button variant="default" size="compact-sm" onClick={onDiscard} disabled={form.submitting}>
        Discard
      </Button>
      <Button size="compact-sm" onClick={onSave} loading={form.submitting}>
        Save
      </Button>
    </ActionBar>
  );
}
