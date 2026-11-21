import { useState } from 'react';
import {
  Badge,
  Button,
  Checkbox,
  Group,
  Progress,
  RingProgress,
  Stack,
  Surface,
  Switch,
  Text,
  useMantineTheme,
} from '@mantine/core';
import classes from './HomePageColorsPreview.module.css';

const REVENUE = [38, 52, 45, 61, 48, 70, 58, 76, 64, 82, 71, 94];

const TASKS = [
  'Design review',
  'Accessibility audit',
  'Release notes',
  'Migration guide',
  'Publish packages',
];

function RevenueCard() {
  const bars = REVENUE.map((value, index) => (
    <div
      key={index}
      className={classes.bar}
      style={{ height: `${value}%` }}
      data-current={index === REVENUE.length - 1 || undefined}
    />
  ));

  return (
    <Surface level={0} withBorder radius="md" p="lg" className={classes.card}>
      <Text size="sm" className={classes.label}>
        Revenue
      </Text>
      <Text className={classes.value}>$48,210</Text>
      <Text size="sm">
        <span className={classes.trend}>+12.4%</span> from last month
      </Text>
      <div className={classes.bars} aria-hidden>
        {bars}
      </div>
    </Surface>
  );
}

function UsersCard() {
  const theme = useMantineTheme();

  return (
    <Surface level={0} withBorder radius="md" p="lg" className={classes.card} data-hidden-mobile>
      <Group justify="space-between" wrap="nowrap" align="flex-start">
        <div>
          <Text size="sm" className={classes.label}>
            Active users
          </Text>
          <Text className={classes.value}>2,874</Text>
          <Text size="sm">72% of monthly goal</Text>
        </div>
        <RingProgress
          size={92}
          thickness={9}
          roundCaps
          sections={[{ value: 72, color: theme.primaryColor }]}
          label={
            <Text ta="center" size="sm" className={classes.ringLabel}>
              72%
            </Text>
          }
        />
      </Group>

      <div className={classes.split}>
        <div>
          <Text size="sm" className={classes.label}>
            New
          </Text>
          <Text className={classes.splitValue}>312</Text>
        </div>
        <div>
          <Text size="sm" className={classes.label}>
            Returning
          </Text>
          <Text className={classes.splitValue}>2,562</Text>
        </div>
      </div>
    </Surface>
  );
}

function ChecklistCard() {
  const [done, setDone] = useState(TASKS.slice(0, 3));

  const toggle = (task: string) =>
    setDone((current) =>
      current.includes(task) ? current.filter((item) => item !== task) : [...current, task]
    );

  const items = TASKS.map((task) => (
    <Checkbox key={task} label={task} checked={done.includes(task)} onChange={() => toggle(task)} />
  ));

  return (
    <Surface level={0} withBorder radius="md" p="lg" className={classes.card} data-hidden-mobile>
      <Group justify="space-between" wrap="nowrap">
        <Text className={classes.cardTitle}>Launch checklist</Text>
        <Badge>
          {done.length} of {TASKS.length} done
        </Badge>
      </Group>
      <Progress
        value={(done.length / TASKS.length) * 100}
        mt="md"
        aria-label="Launch checklist progress"
      />
      <Stack gap="sm" mt="lg">
        {items}
      </Stack>
    </Surface>
  );
}

function NotificationsCard() {
  return (
    <Surface level={0} withBorder radius="md" p="lg" className={classes.card}>
      <Text className={classes.cardTitle}>Notifications</Text>
      <Text size="sm" mt={4}>
        Choose what your team hears about
      </Text>

      <Stack gap="md" mt="lg">
        <Switch label="Product updates" description="New features and releases" defaultChecked />
        <Switch label="Weekly digest" description="Summary of team activity" defaultChecked />
        <Switch label="Mentions only" description="Mute everything else" />
      </Stack>

      <Group justify="flex-end" gap="xs" mt="xl">
        <Button variant="default">Cancel</Button>
        <Button>Save changes</Button>
      </Group>
    </Surface>
  );
}

export function HomePageColorsPreview() {
  return (
    <div className={classes.root}>
      <RevenueCard />
      <UsersCard />
      <ChecklistCard />
      <NotificationsCard />
    </div>
  );
}
