'use client';

import { useState } from 'react';
import { IconDownload, IconPlus } from '@tabler/icons-react';
import {
  AppShell,
  Anchor,
  Breadcrumbs,
  Button,
  Grid,
  Group,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { PresetFrame } from '@/components/PresetFrame';
import { PresetProvider } from '@/components/PresetProvider';
import { ActivityCard } from './ActivityCard';
import { AppHeader } from './AppHeader';
import { AppNavbar } from './AppNavbar';
import { tasks as initialTasks } from './data';
import { GettingStartedCard } from './GettingStartedCard';
import { NewTaskModal } from './NewTaskModal';
import { SettingsCard } from './SettingsCard';
import { StatsGrid } from './StatsGrid';
import { TasksCard } from './TasksCard';
import { TeamCard } from './TeamCard';
import { theme } from './theme';
import { ThroughputCard } from './ThroughputCard';
import { WorkspaceFaqCard } from './WorkspaceFaqCard';

function Workspace() {
  const [navbarOpened, navbar] = useDisclosure();
  const [modalOpened, setModalOpened] = useState(false);
  const [tasks, setTasks] = useState(initialTasks);
  const [query, setQuery] = useState('');

  return (
    <AppShell
      mode="static"
      style={{ overflow: 'visible' }}
      header={{ height: 60 }}
      navbar={{ width: 240, breakpoint: 'sm', collapsed: { mobile: !navbarOpened } }}
      padding="lg"
    >
      <AppShell.Header>
        <AppHeader
          navbarOpened={navbarOpened}
          onNavbarToggle={navbar.toggle}
          query={query}
          onQueryChange={setQuery}
        />
      </AppShell.Header>

      <AppShell.Navbar style={{ height: 'calc(100dvh - var(--app-shell-header-offset))' }}>
        <AppNavbar />
      </AppShell.Navbar>

      <AppShell.Main>
        <Stack gap="lg">
          <Group justify="space-between" align="flex-end">
            <div>
              <Breadcrumbs mb="xs">
                <Anchor href="#" size="sm" onClick={(event) => event.preventDefault()}>
                  Workspace
                </Anchor>
                <Text size="sm">Overview</Text>
              </Breadcrumbs>
              <Title order={1} size="h2">
                Overview
              </Title>
              <Text size="sm">Sprint 14, October 21 – November 3</Text>
            </div>
            <Group gap="xs">
              <Button variant="default" leftSection={<IconDownload size={16} />}>
                Export
              </Button>
              <Button leftSection={<IconPlus size={16} />} onClick={() => setModalOpened(true)}>
                New task
              </Button>
            </Group>
          </Group>

          <StatsGrid />

          <Grid>
            <Grid.Col span={{ base: 12, md: 8 }}>
              <ThroughputCard />
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 4 }}>
              <TeamCard />
            </Grid.Col>
          </Grid>

          <TasksCard tasks={tasks} query={query} />

          <Grid>
            <Grid.Col span={{ base: 12, md: 7 }}>
              <Stack gap="md">
                <SettingsCard />
                <WorkspaceFaqCard />
              </Stack>
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 5 }}>
              <Stack gap="md">
                <ActivityCard />
                <GettingStartedCard />
              </Stack>
            </Grid.Col>
          </Grid>
        </Stack>
      </AppShell.Main>

      <NewTaskModal
        opened={modalOpened}
        onClose={() => setModalOpened(false)}
        onCreate={(task) => {
          setTasks((current) => [
            {
              ...task,
              id: `PRJ-${Number(current[0].id.slice(4)) + 1}`,
              status: 'To do',
              progress: 0,
            },
            ...current,
          ]);
        }}
      />
    </AppShell>
  );
}

export function Generic() {
  return (
    <PresetProvider theme={theme}>
      <PresetFrame>
        <Workspace />
      </PresetFrame>
    </PresetProvider>
  );
}
