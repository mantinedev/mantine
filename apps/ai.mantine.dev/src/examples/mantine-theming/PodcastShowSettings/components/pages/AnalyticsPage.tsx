'use client';

import { IconChartBar } from '@tabler/icons-react';
import { Container, EmptyState, Surface } from '@mantine/core';
import { useAppState } from '../AppState/AppStateProvider';
import { PageHeader } from '../PageHeader/PageHeader';

export function AnalyticsPage() {
  const { currentShow } = useAppState();

  return (
    <Container size="lg" px={0}>
      <PageHeader
        title="Analytics"
        description={`Downloads, listeners and platforms for ${currentShow.title}`}
      />
      <Surface withBorder p="xl">
        <EmptyState
          icon={<IconChartBar size={24} />}
          title="Reports are being prepared"
          description="Analytics appear here a day after the first downloads are counted."
        />
      </Surface>
    </Container>
  );
}
