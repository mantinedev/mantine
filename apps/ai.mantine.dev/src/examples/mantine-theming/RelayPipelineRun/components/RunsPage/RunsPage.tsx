import { Text, Title, UnstyledButton } from '@mantine/core';
import { getHistory, PROJECT_BY_ID } from '../../data/runs';
import { formatDuration, formatRelative } from '../../lib/format';
import { useNow } from '../../lib/useNow';
import { openRun, useRoute } from '../../state/route';
import { useRun } from '../../state/runStore';
import { runDuration, runStatus } from '../../state/selectors';
import { STATUS_META, StatusIcon } from '../StatusIcon/StatusIcon';
import classes from './RunsPage.module.css';

export function RunsPage() {
  const route = useRoute();
  const project = PROJECT_BY_ID[route.projectId];
  const latest = useRun(project.id, project.lastRun.number);
  const now = useNow(30_000);
  const runs = getHistory(project.id)
    .map((entry) =>
      entry.number === latest.number
        ? { ...entry, status: runStatus(latest), durationMs: runDuration(latest, now) }
        : entry
    )
    .reverse();

  return (
    <div className={classes.root}>
      <Title order={1}>Runs</Title>
      <Text size="sm" mt={4}>
        The last 20 runs of {project.name} on {project.defaultBranch}
      </Text>
      <ul className={classes.list}>
        {runs.map((entry) => (
          <li key={entry.number}>
            <UnstyledButton
              className={classes.row}
              onClick={() => openRun(project.id, entry.number)}
            >
              <StatusIcon status={entry.status} size="sm" />
              <span className={classes.texts}>
                <Text component="span" size="sm" className={classes.message} truncate>
                  {entry.message}
                </Text>
                <Text component="span" size="xs">
                  #{entry.number} · {STATUS_META[entry.status].label} ·{' '}
                  {formatRelative(entry.startedAt, now)}
                </Text>
              </span>
              <span className={classes.duration}>{formatDuration(entry.durationMs)}</span>
            </UnstyledButton>
          </li>
        ))}
      </ul>
    </div>
  );
}
