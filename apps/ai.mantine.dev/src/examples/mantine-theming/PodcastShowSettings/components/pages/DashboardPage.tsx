'use client';

import { Container, SimpleGrid, Stat, Surface } from '@mantine/core';
import { useAppState } from '../AppState/AppStateProvider';
import { PageHeader } from '../PageHeader/PageHeader';

export function DashboardPage() {
  const { currentShow } = useAppState();

  return (
    <Container size="lg" px={0}>
      <PageHeader
        title="Dashboard"
        description={`How ${currentShow.title} is doing over the last 30 days`}
      />
      <SimpleGrid cols={{ base: 1, xs: 2, md: 4 }}>
        <Surface withBorder p="md">
          <Stat label="Downloads" value={48210} thousandSeparator diff={8.1} />
        </Surface>
        <Surface withBorder p="md">
          <Stat label="Listeners" value={12940} thousandSeparator diff={3.4} />
        </Surface>
        <Surface withBorder p="md">
          <Stat label="Average listen" value={31} suffix=" min" diff={-1.2} />
        </Surface>
        <Surface withBorder p="md">
          <Stat label="Episodes" value={currentShow.episodeCount} />
        </Surface>
      </SimpleGrid>
    </Container>
  );
}
