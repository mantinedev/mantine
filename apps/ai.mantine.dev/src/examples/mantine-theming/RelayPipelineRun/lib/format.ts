import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

const NBSP = ' ';

/** `1h 4m`, `8m 14s`, `42s` – parts joined with non-breaking spaces */
export function formatDuration(ms: number) {
  if (ms < 1000) {
    return ms <= 0 ? '0s' : `${(ms / 1000).toFixed(1)}s`;
  }
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}h${NBSP}${minutes}m`;
  }
  if (minutes > 0) {
    return `${minutes}m${NBSP}${seconds}s`;
  }
  return `${seconds}s`;
}

/** Test durations: `12ms`, `1.24s` */
export function formatTestDuration(ms: number) {
  if (ms < 1000) {
    return `${Math.round(ms)}ms`;
  }
  return `${(ms / 1000).toFixed(2)}s`;
}

export function formatRelative(time: number, now: number) {
  return dayjs(time).from(now);
}

export function formatExactTime(time: number) {
  return dayjs(time).format('MMM D, YYYY [at] HH:mm:ss');
}

export function formatClock(time: number) {
  return dayjs(time).format('HH:mm:ss');
}

export function formatBytes(bytes: number) {
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(unit === 0 || value >= 100 ? 0 : 1)}${NBSP}${units[unit]}`;
}

export function shortSha(sha: string) {
  return sha.slice(0, 7);
}
