import { Button, Group, Text } from '@mantine/core';
import type { Order } from '../../data/types';
import { formatDate } from '../../lib/dates';
import { cafeName } from '../../lib/orders';

interface CancelOrderConfirmProps {
  order: Order;
  onCancel: () => void;
  onConfirm: () => void;
}

export function CancelOrderConfirm({ order, onCancel, onConfirm }: CancelOrderConfirmProps) {
  return (
    <>
      <Text size="sm">
        {cafeName(order.cafeId)} will not receive this order on {formatDate(order.shipDate)}. A
        cancelled order cannot be reopened.
      </Text>
      <Group justify="flex-end" mt="lg" gap="xs">
        <Button variant="default" onClick={onCancel} data-autofocus>
          Keep order
        </Button>
        <Button color="red" onClick={onConfirm}>
          Cancel order
        </Button>
      </Group>
    </>
  );
}
