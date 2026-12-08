import { Badge } from '@mantine/core';
import { STATUS_META } from '../../data/catalog';
import type { OrderStatus } from '../../data/types';

export function StatusBadge({ status, size = 'sm' }: { status: OrderStatus; size?: 'sm' | 'md' }) {
  const meta = STATUS_META[status];
  return (
    <Badge variant="dot" color={meta.color} size={size}>
      {meta.label}
    </Badge>
  );
}
