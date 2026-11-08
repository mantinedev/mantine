import { Badge } from '@mantine/core';
import type { JobStatus, RunStatus, TestStatus } from '../../data/types';
import { STATUS_META } from '../StatusIcon/StatusIcon';

const TEST_META: Record<TestStatus, { label: string; color: string }> = {
  passed: { label: 'Passed', color: 'green' },
  failed: { label: 'Failed', color: 'red' },
  flaky: { label: 'Flaky', color: 'yellow' },
  skipped: { label: 'Skipped', color: 'gray' },
};

/** Status of a row in a list or table: a dot in the status color next to the label */
export function StatusBadge({ status }: { status: JobStatus | RunStatus }) {
  return (
    <Badge variant="dot" color={STATUS_META[status].color} size="sm">
      {STATUS_META[status].label}
    </Badge>
  );
}

export function TestStatusBadge({ status }: { status: TestStatus }) {
  return (
    <Badge variant="dot" color={TEST_META[status].color} size="sm">
      {TEST_META[status].label}
    </Badge>
  );
}
