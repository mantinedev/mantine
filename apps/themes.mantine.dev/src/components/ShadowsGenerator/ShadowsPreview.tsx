'use client';

import { useId, useMemo, useRef } from 'react';
import { IconCheck, IconCopy, IconPencil, IconTrash } from '@tabler/icons-react';
import {
  Button,
  Card,
  createTheme,
  Group,
  MantineProvider,
  Notification,
  Paper,
  Text,
  UnstyledButton,
} from '@mantine/core';
import type { ShadowSize } from '@/preview';
import classes from './ShadowsGenerator.module.css';

const MENU_ITEMS = [
  { label: 'Rename', icon: IconPencil },
  { label: 'Duplicate', icon: IconCopy },
  { label: 'Delete', icon: IconTrash },
];

function PreviewLabel({ children }: { children: React.ReactNode }) {
  return (
    <Text size="xs" className={classes.previewLabel}>
      {children}
    </Text>
  );
}

function PreviewComponents() {
  return (
    <div className={classes.previewGrid} inert>
      <div>
        <PreviewLabel>Card, sm</PreviewLabel>
        <Card shadow="sm" padding="lg">
          <Text fw={600}>Quarterly report</Text>
          <Text size="sm" mt={4}>
            Revenue grew 12% over the last three months.
          </Text>
          <Button variant="default" size="xs" mt="md">
            Open report
          </Button>
        </Card>
      </div>

      <div>
        <PreviewLabel>Menu dropdown, md</PreviewLabel>
        <Paper shadow="md" p={4} className={classes.previewMenu}>
          {MENU_ITEMS.map((item) => (
            <UnstyledButton key={item.label} className={classes.previewMenuItem}>
              <item.icon size={16} stroke={1.5} />
              {item.label}
            </UnstyledButton>
          ))}
        </Paper>
      </div>

      <div>
        <PreviewLabel>Notification, md</PreviewLabel>
        <Notification
          title="Theme saved"
          icon={<IconCheck size={18} />}
          color="teal"
          withCloseButton={false}
        >
          Shadows are applied to every component
        </Notification>
      </div>

      <div>
        <PreviewLabel>Modal, xl</PreviewLabel>
        <Paper shadow="xl" p="lg">
          <Text fw={600}>Discard changes?</Text>
          <Text size="sm" mt={4}>
            Unsaved edits to this theme will be lost.
          </Text>
          <Group justify="flex-end" gap="xs" mt="md">
            <Button variant="default" size="xs">
              Cancel
            </Button>
            <Button size="xs">Discard</Button>
          </Group>
        </Paper>
      </div>
    </div>
  );
}

interface SchemePreviewProps {
  scheme: 'light' | 'dark';
  shadows: Record<ShadowSize, string>;
}

function SchemePreview({ scheme, shadows }: SchemePreviewProps) {
  const ref = useRef<HTMLDivElement>(null);
  const id = `shadows-preview-${scheme}-${useId().replace(/[^a-z0-9]/gi, '')}`;
  const theme = useMemo(() => createTheme({ shadows }), [shadows]);

  return (
    <div ref={ref} id={id} className={classes.previewScheme} data-scheme={scheme}>
      <MantineProvider
        theme={theme}
        cssVariablesSelector={`#${id}`}
        getRootElement={() => ref.current ?? undefined}
        forceColorScheme={scheme}
        deduplicateCssVariables={false}
        withGlobalClasses={false}
      >
        <PreviewComponents />
      </MantineProvider>
    </div>
  );
}

interface ShadowsPreviewProps {
  shadows: Record<ShadowSize, string>;
}

export function ShadowsPreview({ shadows }: ShadowsPreviewProps) {
  return (
    <div className={classes.preview}>
      <SchemePreview scheme="light" shadows={shadows} />
      <SchemePreview scheme="dark" shadows={shadows} />
    </div>
  );
}
