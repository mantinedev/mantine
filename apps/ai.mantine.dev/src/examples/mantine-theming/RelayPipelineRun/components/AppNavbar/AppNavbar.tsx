import dayjs from 'dayjs';
import {
  IconArrowsSplit2,
  IconHistory,
  IconPackage,
  IconServer2,
  IconSettings,
} from '@tabler/icons-react';
import { NavLink, Progress, ScrollArea, Text } from '@mantine/core';
import { TEAM } from '../../data/runs';
import { navigate, useRoute, type Page } from '../../state/route';
import { ProjectSwitcher } from '../ProjectSwitcher/ProjectSwitcher';
import classes from './AppNavbar.module.css';

const LINKS: { page: Page; label: string; icon: typeof IconHistory }[] = [
  { page: 'runs', label: 'Runs', icon: IconHistory },
  { page: 'pipelines', label: 'Pipelines', icon: IconArrowsSplit2 },
  { page: 'artifacts', label: 'Artifacts', icon: IconPackage },
  { page: 'environments', label: 'Environments', icon: IconServer2 },
  { page: 'settings', label: 'Settings', icon: IconSettings },
];

export function AppNavbar() {
  const route = useRoute();
  const { used, included } = TEAM.buildMinutes;
  const percent = Math.round((used / included) * 100);
  const resets = dayjs().add(1, 'month').startOf('month').format('MMM D');

  return (
    <nav className={classes.root} aria-label="Project">
      <div className={classes.switcher}>
        <ProjectSwitcher />
      </div>

      <ScrollArea className={classes.links}>
        {LINKS.map((link) => {
          // The run page belongs to Runs
          const active = route.page === link.page || (link.page === 'runs' && route.page === 'run');
          return (
            <NavLink
              key={link.page}
              component="button"
              type="button"
              variant="rail"
              size="md"
              label={link.label}
              leftSection={<link.icon size={20} stroke={1.7} />}
              active={active}
              aria-current={active ? 'page' : undefined}
              onClick={() => navigate({ page: link.page })}
            />
          );
        })}
      </ScrollArea>

      <div className={classes.minutes}>
        <div className={classes.minutesHeader}>
          <Text size="sm" className={classes.minutesLabel}>
            Build minutes
          </Text>
          <Text size="xs" className={classes.nowrap}>
            {percent}%
          </Text>
        </div>
        <Progress value={percent} size="sm" mt={6} aria-label={`Build minutes used: ${percent}%`} />
        <Text size="xs" mt={6}>
          <span className={classes.nowrap}>
            {used.toLocaleString('en-US')} of {included.toLocaleString('en-US')} min
          </span>{' '}
          used by {TEAM.name} this month · resets <span className={classes.nowrap}>{resets}</span>
        </Text>
      </div>
    </nav>
  );
}
