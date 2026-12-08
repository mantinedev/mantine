'use client';

import { useState } from 'react';
import { IconCheck, IconUpload } from '@tabler/icons-react';
import { Button, SegmentedControl, SimpleGrid, Text, ThemeIcon, Title } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { PresetFrame } from '@/components/PresetFrame';
import { PresetProvider } from '@/components/PresetProvider';
import { usePresetNotifications } from '@/components/use-preset-notifications';
import { CrewsCard } from './CrewsCard';
import { KpiStrip } from './KpiStrip';
import { RebalancingQueue } from './RebalancingQueue';
import { RidesChart } from './RidesChart';
import { StationsTable } from './StationsTable';
import { cssVariablesResolver, theme } from './theme';
import { TopBar } from './TopBar';
import classes from './Riverline.module.css';

const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600&family=Barlow+Semi+Condensed:wght@500;600;700&display=swap';

function Dashboard() {
  const [selected, setSelected] = useState(['lovejoy', 'water']);
  const { store: notificationsStore, show } = usePresetNotifications();

  const dispatch = () => {
    const count = selected.length;
    show(`Van 4 (Jordan Reyes) has ${count} new ${count === 1 ? 'stop' : 'stops'} on its route.`, {
      title: 'Van dispatched',
      icon: (
        <ThemeIcon radius="xl" size={24}>
          <IconCheck size={15} stroke={2.5} />
        </ThemeIcon>
      ),
      role: 'status',
    });
  };

  return (
    <div className={classes.root}>
      <TopBar />

      <main className={classes.content}>
        <div className={classes.pageHead}>
          <div>
            <Title order={1} className={classes.pageTitle}>
              Network overview
            </Title>
            <Text size="sm" mt="2xs">
              Tuesday, October 27. Synced 40 seconds ago.
            </Text>
          </div>
          <div className={classes.headActions}>
            <SegmentedControl data={['Today', '7 days', '30 days']} aria-label="Period" />
            <Button
              variant="default"
              leftSection={<IconUpload size={18} stroke={1.75} />}
              className={classes.export}
            >
              Export
            </Button>
          </div>
        </div>

        <KpiStrip />
        <RidesChart />

        <SimpleGrid type="container" cols={{ base: 1, '900px': 2 }} spacing="lg">
          <RebalancingQueue
            selected={selected}
            onSelectedChange={setSelected}
            onDispatch={dispatch}
          />
          <CrewsCard />
        </SimpleGrid>

        <StationsTable />
      </main>

      <Notifications
        store={notificationsStore}
        limit={1}
        autoClose={3200}
        transitionDuration={160}
        containerWidth={360}
        withinPortal={false}
        classNames={{ root: classes.notificationsRoot, notification: classes.dispatchNotification }}
      />
    </div>
  );
}

export function Riverline() {
  return (
    <>
      <link rel="stylesheet" href={FONTS_URL} precedence="default" />
      <PresetProvider theme={theme} cssVariablesResolver={cssVariablesResolver}>
        <PresetFrame>
          <Dashboard />
        </PresetFrame>
      </PresetProvider>
    </>
  );
}
