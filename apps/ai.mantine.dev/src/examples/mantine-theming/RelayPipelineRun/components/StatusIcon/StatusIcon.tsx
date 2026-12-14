import {
  IconBan,
  IconCheck,
  IconClock,
  IconLoader2,
  IconPlayerSkipForward,
  IconX,
} from '@tabler/icons-react';
import { ThemeIcon, type MantineSize } from '@mantine/core';
import type { JobStatus, RunStatus } from '../../data/types';
import classes from './StatusIcon.module.css';

export const STATUS_META: Record<JobStatus, { label: string; color: string }> = {
  passed: { label: 'Passed', color: 'green' },
  failed: { label: 'Failed', color: 'red' },
  running: { label: 'Running', color: 'relay' },
  queued: { label: 'Queued', color: 'gray' },
  skipped: { label: 'Skipped', color: 'gray' },
  cancelled: { label: 'Cancelled', color: 'gray' },
};

const ICON_SIZES: Record<string, number> = { xs: 10, sm: 12, md: 14, lg: 18 };

interface StatusIconProps {
  status: JobStatus | RunStatus;
  size?: MantineSize;
}

/** A status mark: a check or a cross on a colored circle, neutral tiles for statuses without color */
export function StatusIcon({ status, size = 'sm' }: StatusIconProps) {
  const iconSize = ICON_SIZES[size] ?? 12;
  const label = STATUS_META[status].label;
  const stroke = 2.6;

  if (status === 'passed' || status === 'failed' || status === 'running') {
    const Icon = status === 'passed' ? IconCheck : status === 'failed' ? IconX : IconLoader2;
    return (
      <ThemeIcon
        color={STATUS_META[status].color}
        radius="xl"
        size={size}
        autoContrast
        role="img"
        aria-label={label}
        className={classes.root}
      >
        <Icon
          size={iconSize}
          stroke={stroke}
          className={status === 'running' ? classes.spin : undefined}
        />
      </ThemeIcon>
    );
  }

  const Icon =
    status === 'queued' ? IconClock : status === 'skipped' ? IconPlayerSkipForward : IconBan;
  return (
    <ThemeIcon
      variant="default"
      radius="xl"
      size={size}
      role="img"
      aria-label={label}
      className={classes.root}
    >
      <Icon size={iconSize} stroke={2.2} />
    </ThemeIcon>
  );
}
