import { Surface, Text, Title, Tooltip, UnstyledButton, VisuallyHidden } from '@mantine/core';
import { getHistory, PROJECT_BY_ID } from '../../data/runs';
import type { HistoryRun, Run, RunStatus } from '../../data/types';
import { formatDuration, formatRelative } from '../../lib/format';
import { openRun } from '../../state/route';
import { runDuration, runStatus } from '../../state/selectors';
import { STATUS_META, StatusIcon } from '../StatusIcon/StatusIcon';
import classes from './RunHistoryChart.module.css';

const LEGEND: RunStatus[] = ['passed', 'failed', 'cancelled', 'running'];

/** Durations of the last 20 runs of the default branch, one bar per run colored by its status */
export function RunHistoryChart({ run, now }: { run: Run; now: number }) {
  const project = PROJECT_BY_ID[run.projectId];
  const history: HistoryRun[] = getHistory(run.projectId).map((entry) =>
    entry.number === run.number
      ? { ...entry, status: runStatus(run), durationMs: runDuration(run, now) }
      : entry
  );
  const max = Math.max(...history.map((entry) => entry.durationMs));
  const scaleMax = Math.ceil(max / 60_000) * 60_000;
  const shown = new Set(history.map((entry) => entry.status));

  return (
    <Surface withBorder p="md" className={classes.root}>
      <Title order={3}>Last 20 runs of {project.defaultBranch}</Title>
      <Text size="xs" mt={2}>
        Duration of each run, oldest first
      </Text>

      <ul className={classes.legend} aria-label="Legend">
        {LEGEND.filter((status) => shown.has(status)).map((status) => (
          <li key={status} className={classes.legendItem}>
            <StatusIcon status={status} size="xs" />
            {STATUS_META[status].label}
          </li>
        ))}
      </ul>

      <div className={classes.chart} aria-hidden>
        <div className={classes.axis}>
          <span>{Math.round(scaleMax / 60_000)}m</span>
          <span>{Math.round((scaleMax / 120_000) * 10) / 10}m</span>
          <span>0</span>
        </div>
        <div className={classes.plot}>
          <div className={classes.grid} />
          {history.map((entry) => {
            const current = entry.number === run.number;
            return (
              <Tooltip
                key={entry.number}
                label={
                  <>
                    <div className={classes.tipTitle}>
                      #{entry.number} · {STATUS_META[entry.status].label}
                    </div>
                    <div>
                      {formatDuration(entry.durationMs)} · {formatRelative(entry.startedAt, now)}
                    </div>
                  </>
                }
                withArrow
              >
                <UnstyledButton
                  className={classes.column}
                  data-current={current || undefined}
                  onClick={() => openRun(run.projectId, entry.number)}
                  tabIndex={-1}
                >
                  <span
                    className={classes.bar}
                    data-status={entry.status}
                    style={{ height: `${Math.max(3, (entry.durationMs / scaleMax) * 100)}%` }}
                  />
                </UnstyledButton>
              </Tooltip>
            );
          })}
        </div>
      </div>
      <div className={classes.xAxis} aria-hidden>
        <span>#{history[0].number}</span>
        <span>#{history[history.length - 1].number}</span>
      </div>

      <VisuallyHidden>
        <table>
          <caption>Last 20 runs of {project.defaultBranch}</caption>
          <thead>
            <tr>
              <th>Run</th>
              <th>Status</th>
              <th>Duration</th>
            </tr>
          </thead>
          <tbody>
            {history.map((entry) => (
              <tr key={entry.number}>
                <td>
                  <button type="button" onClick={() => openRun(run.projectId, entry.number)}>
                    #{entry.number}
                  </button>
                </td>
                <td>{STATUS_META[entry.status].label}</td>
                <td>{formatDuration(entry.durationMs)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </VisuallyHidden>
    </Surface>
  );
}
