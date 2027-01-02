import {
  IconCalendarEvent,
  IconCheck,
  IconClock,
  IconCopy,
  IconDots,
  IconDownload,
  IconGitBranch,
  IconGitCommit,
  IconGitPullRequest,
  IconHandClick,
  IconHourglassHigh,
  IconLink,
  IconPlayerStop,
  IconRefresh,
} from '@tabler/icons-react';
import {
  ActionIcon,
  Avatar,
  Button,
  CopyButton,
  Menu,
  Text,
  Title,
  Tooltip,
  UnstyledButton,
} from '@mantine/core';
import { useClipboard } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import type { Run, Trigger } from '../../data/types';
import { formatDuration, formatExactTime, formatRelative, shortSha } from '../../lib/format';
import { useNow } from '../../lib/useNow';
import { absoluteUrl, navigate, useRoute } from '../../state/route';
import { cancelRun, rerunAllJobs, rerunFailedJobs } from '../../state/runStore';
import { failedJobs, isActive, runDuration, runStatus } from '../../state/selectors';
import { STATUS_META, StatusIcon } from '../StatusIcon/StatusIcon';
import { downloadRunLogs } from './download-logs';
import classes from './RunHeader.module.css';

const TRIGGERS: Record<Trigger, { label: string; icon: typeof IconGitCommit }> = {
  push: { label: 'Push', icon: IconGitCommit },
  pull_request: { label: 'Pull request', icon: IconGitPullRequest },
  schedule: { label: 'Schedule', icon: IconCalendarEvent },
  manual: { label: 'Manual', icon: IconHandClick },
};

export function RunHeader({ run }: { run: Run }) {
  const route = useRoute();
  const status = runStatus(run);
  const running = isActive(status);
  const now = useNow(running ? 1000 : 30_000);
  const failed = failedJobs(run);
  const trigger = TRIGGERS[run.trigger];
  const clipboard = useClipboard();

  const rerunFailed = () => {
    rerunFailedJobs(run);
    // Follow the first re-run job and its new attempt
    navigate(
      { tab: 'pipeline', jobId: failed[0]?.id ?? null, attempt: null, line: null },
      { replace: true }
    );
  };

  const copyLink = () => {
    clipboard.copy(
      absoluteUrl({ ...route, tab: 'pipeline', jobId: null, attempt: null, line: null })
    );
    notifications.show({ title: 'Link copied', message: `Run #${run.number} of ${run.projectId}` });
  };

  let primary = (
    <Button leftSection={<IconRefresh />} onClick={() => rerunAllJobs(run)}>
      Re-run all jobs
    </Button>
  );
  if (running) {
    primary = (
      <Button leftSection={<IconPlayerStop />} variant="default" onClick={() => cancelRun(run)}>
        Cancel run
      </Button>
    );
  } else if (failed.length > 0) {
    primary = (
      <Button leftSection={<IconRefresh />} onClick={rerunFailed}>
        Re-run failed jobs
      </Button>
    );
  }

  return (
    <header className={classes.root}>
      <div className={classes.main}>
        <div className={classes.status}>
          <StatusIcon status={status} size="md" />
          <Text size="sm" className={classes.statusLabel}>
            {STATUS_META[status].label}
          </Text>
          <Text size="sm" className={classes.runNumber}>
            Run #{run.number}
          </Text>
        </div>
        <Title order={1} className={classes.title}>
          {run.commit.message}
        </Title>

        <ul className={classes.meta} aria-label="Run details">
          <li className={classes.metaItem}>
            <IconGitBranch size={16} aria-hidden />
            <span className={classes.branch}>{run.branch}</span>
          </li>
          <li className={classes.metaItem}>
            <CopyButton value={run.commit.sha} timeout={1600}>
              {({ copied, copy }) => (
                <Tooltip
                  label={copied ? 'Full SHA copied' : `Copy ${run.commit.sha}`}
                  withArrow
                  events={{ hover: true, focus: true, touch: true }}
                >
                  <UnstyledButton
                    onClick={copy}
                    className={classes.sha}
                    aria-label={`Commit ${shortSha(run.commit.sha)}, copy full SHA`}
                  >
                    <span>{shortSha(run.commit.sha)}</span>
                    {copied ? (
                      <IconCheck size={14} aria-hidden />
                    ) : (
                      <IconCopy size={14} aria-hidden />
                    )}
                  </UnstyledButton>
                </Tooltip>
              )}
            </CopyButton>
          </li>
          <li className={classes.metaItem}>
            <Avatar size={20} radius="xl" color="grape" aria-hidden>
              {run.commit.author.name
                .split(' ')
                .map((part) => part[0])
                .join('')}
            </Avatar>
            <span>{run.commit.author.name}</span>
          </li>
          <li className={classes.metaItem}>
            <trigger.icon size={16} aria-hidden />
            <span>{trigger.label}</span>
          </li>
          <li className={classes.metaItem}>
            <IconClock size={16} aria-hidden />
            <Tooltip
              label={formatExactTime(run.startedAt)}
              withArrow
              events={{ hover: true, focus: true, touch: true }}
            >
              <time
                dateTime={new Date(run.startedAt).toISOString()}
                tabIndex={0}
                className={classes.time}
              >
                Started {formatRelative(run.startedAt, now)}
              </time>
            </Tooltip>
          </li>
          <li className={classes.metaItem}>
            <IconHourglassHigh size={16} aria-hidden />
            <span className={classes.duration} aria-label="Duration">
              {formatDuration(runDuration(run, now))}
            </span>
          </li>
        </ul>
      </div>

      <div className={classes.actions}>
        {primary}
        <Menu position="bottom-end" width={220}>
          <Menu.Target>
            <ActionIcon variant="default" aria-label="More run actions">
              <IconDots />
            </ActionIcon>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Item
              leftSection={<IconRefresh />}
              onClick={() => rerunAllJobs(run)}
              disabled={running}
            >
              Re-run all jobs
            </Menu.Item>
            <Menu.Item
              leftSection={<IconPlayerStop />}
              onClick={() => cancelRun(run)}
              disabled={!running}
            >
              Cancel run
            </Menu.Item>
            <Menu.Divider />
            <Menu.Item leftSection={<IconDownload />} onClick={() => downloadRunLogs(run)}>
              Download logs
            </Menu.Item>
            <Menu.Item leftSection={<IconLink />} onClick={copyLink}>
              Copy link
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </div>
    </header>
  );
}
