import { Badge } from '@mantine/core';
import type { TestStatus } from '../../data/types';

const TEST_META: Record<TestStatus, { label: string; color: string }> = {
  passed: { label: 'Passed', color: 'green' },
  failed: { label: 'Failed', color: 'red' },
  flaky: { label: 'Flaky', color: 'yellow' },
  skipped: { label: 'Skipped', color: 'gray' },
};

export function TestStatusBadge({ status }: { status: TestStatus }) {
  return (
    <Badge variant="dot" color={TEST_META[status].color} size="sm">
      {TEST_META[status].label}
    </Badge>
  );
}
