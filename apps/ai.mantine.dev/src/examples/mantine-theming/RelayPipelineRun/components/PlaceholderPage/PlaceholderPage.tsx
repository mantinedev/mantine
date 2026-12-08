import { IconTools } from '@tabler/icons-react';
import { Button, EmptyState } from '@mantine/core';
import { PROJECT_BY_ID } from '../../data/runs';
import { openRun, useRoute, type Page } from '../../state/route';

const TITLES: Partial<Record<Page, string>> = {
  pipelines: 'Pipelines',
  artifacts: 'Artifacts',
  environments: 'Environments',
  settings: 'Settings',
};

/** Pages of the sidebar that are not part of this build yet */
export function PlaceholderPage({ page }: { page: Page }) {
  const route = useRoute();
  const project = PROJECT_BY_ID[route.projectId];
  return (
    <EmptyState
      mt="xl"
      icon={<IconTools size={32} />}
      withIndicatorBackground
      title={`${TITLES[page]} of ${project.name}`}
      description="This page is not built yet. The run page shows the pipeline, tests and artifacts of each run."
    >
      <Button variant="default" mt="md" onClick={() => openRun(project.id)}>
        Open the latest run
      </Button>
    </EmptyState>
  );
}
