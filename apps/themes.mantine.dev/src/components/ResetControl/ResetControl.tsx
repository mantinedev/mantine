'use client';

import { IconRestore } from '@tabler/icons-react';
import { ActionIcon, Tooltip } from '@mantine/core';
import { hasPresetValues } from '@/hooks/preset-storage';
import { useEditorParams } from '@/hooks/use-editor-params';

export function ResetControl() {
  const { overrides, resetPreset } = useEditorParams();
  const changed = hasPresetValues(overrides);

  return (
    <Tooltip label="Reset theme changes" floatingStrategy="fixed" disabled={!changed}>
      <ActionIcon
        variant="default"
        size="input-sm"
        onClick={resetPreset}
        disabled={!changed}
        aria-label="Reset theme changes"
      >
        <IconRestore size={18} stroke={1.5} />
      </ActionIcon>
    </Tooltip>
  );
}
