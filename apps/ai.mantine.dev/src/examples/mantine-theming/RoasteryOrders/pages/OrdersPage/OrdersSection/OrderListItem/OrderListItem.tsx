import { Checkbox, Group, Text } from '@mantine/core';
import { StatusBadge } from '../../../../components/StatusBadge/StatusBadge';
import type { Order } from '../../../../data/types';
import { formatRelativeDay } from '../../../../lib/dates';
import { formatMoney } from '../../../../lib/format';
import { cafeName, itemsSummary, orderTotal } from '../../../../lib/orders';
import { OrderRowActions } from '../OrderRowActions';
import classes from './OrderListItem.module.css';

const RELATIVE = ['Today', 'Tomorrow', 'Yesterday'];
const shipLabel = (date: string) => {
  const label = formatRelativeDay(date);
  return RELATIVE.includes(label) ? label.toLowerCase() : label;
};

interface OrderListItemProps {
  order: Order;
  selected: boolean;
  onToggleSelected: () => void;
}

export function OrderListItem({ order, selected, onToggleSelected }: OrderListItemProps) {
  return (
    <div className={classes.item}>
      <Group gap="sm" wrap="nowrap" justify="space-between">
        <Checkbox
          checked={selected}
          onChange={onToggleSelected}
          onClick={(event) => event.stopPropagation()}
          aria-label={`Select order ${order.number}`}
        />
        <Text size="sm" className={classes.cafe} truncate flex={1}>
          {cafeName(order.cafeId)}
        </Text>
        <Group gap="xs" wrap="nowrap" className={classes.end}>
          <Text size="sm" className={classes.total}>
            {formatMoney(orderTotal(order))}
          </Text>
          <OrderRowActions order={order} />
        </Group>
      </Group>
      <Group gap="xs" wrap="nowrap">
        <Text size="xs">{order.number}</Text>
        <Text size="xs">·</Text>
        <Text size="xs">Ships {shipLabel(order.shipDate)}</Text>
        <StatusBadge status={order.status} />
      </Group>
      <Text size="xs" truncate>
        {itemsSummary(order)}
      </Text>
    </div>
  );
}
