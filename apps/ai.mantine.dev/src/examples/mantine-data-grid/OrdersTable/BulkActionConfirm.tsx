import { useState } from 'react';
import { Alert, Button, Group, Stack, Text, useModalCloseGuard } from '@mantine/core';

export type BulkAction = 'ship' | 'refund';

export function pluralizeOrders(count: number) {
  return `${count} ${count === 1 ? 'order' : 'orders'}`;
}

export const BULK_ACTIONS: Record<
  BulkAction,
  {
    label: string;
    title: string;
    question: (orders: string) => string;
    rule: string;
    confirm: (orders: string) => string;
    done: (orders: string) => string;
    failed: string;
    color?: string;
  }
> = {
  ship: {
    label: 'Mark as shipped',
    title: 'Mark orders as shipped',
    question: (orders) => `Mark ${orders} as shipped?`,
    rule: 'Only paid orders can be shipped.',
    confirm: (orders) => `Mark ${orders} as shipped`,
    done: (orders) => `${orders} marked as shipped`,
    failed: 'Could not mark the orders as shipped',
  },
  refund: {
    label: 'Refund',
    title: 'Refund orders',
    question: (orders) => `Refund ${orders}?`,
    rule: 'Only paid and shipped orders can be refunded.',
    confirm: (orders) => `Refund ${orders}`,
    done: (orders) => `${orders} refunded`,
    failed: 'Could not refund the orders',
    color: 'red',
  },
};

interface BulkActionConfirmProps {
  action: BulkAction;
  selectedCount: number;
  /** Selected orders whose status allows the action */
  eligibleCount: number;
  onConfirm: () => Promise<void>;
}

export function BulkActionConfirm({
  action,
  selectedCount,
  eligibleCount,
  onConfirm,
}: BulkActionConfirmProps) {
  const config = BULK_ACTIONS[action];
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const close = useModalCloseGuard(() => !submitting);
  const skippedCount = selectedCount - eligibleCount;

  const handleConfirm = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await onConfirm();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason));
      setSubmitting(false);
    }
  };

  if (eligibleCount === 0) {
    return (
      <Stack>
        <Text size="sm">
          None of the {pluralizeOrders(selectedCount)} selected can be changed. {config.rule}
        </Text>
        <Group justify="flex-end">
          <Button variant="default" onClick={close} data-autofocus>
            Close
          </Button>
        </Group>
      </Stack>
    );
  }

  return (
    <Stack>
      {error && (
        <Alert color="red" title={config.failed}>
          {error}
        </Alert>
      )}
      <Stack gap="xs">
        <Text>{config.question(pluralizeOrders(selectedCount))}</Text>
        {skippedCount > 0 && (
          <Text size="sm">
            {config.rule} {pluralizeOrders(skippedCount)} will be skipped.
          </Text>
        )}
      </Stack>
      <Group justify="flex-end">
        <Button variant="default" onClick={close} disabled={submitting}>
          Cancel
        </Button>
        <Button color={config.color} loading={submitting} onClick={handleConfirm} data-autofocus>
          {config.confirm(pluralizeOrders(eligibleCount))}
        </Button>
      </Group>
    </Stack>
  );
}
