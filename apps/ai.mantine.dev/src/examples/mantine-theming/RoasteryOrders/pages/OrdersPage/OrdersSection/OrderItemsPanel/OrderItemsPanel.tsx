import { Text } from '@mantine/core';
import type { Order } from '../../../../data/types';
import { formatKg, formatMoney } from '../../../../lib/format';
import { bagLabel, coffeeName, itemKg, itemTotal } from '../../../../lib/orders';
import classes from './OrderItemsPanel.module.css';

export function OrderItemsPanel({ order }: { order: Order }) {
  return (
    <div className={classes.panel}>
      {order.notes && (
        <Text size="sm" className={classes.notes}>
          Note: {order.notes}
        </Text>
      )}
      <ul className={classes.list} aria-label={`Items in order ${order.number}`}>
        {order.items.map((item) => (
          <li key={item.id} className={classes.item}>
            <Text size="sm" truncate>
              {coffeeName(item.coffeeId)}
            </Text>
            <Text size="sm">
              {item.quantity} × {bagLabel(item.bagSize)}
            </Text>
            <Text size="sm" className={classes.number}>
              {formatKg(itemKg(item))}
            </Text>
            <Text size="sm" className={classes.number}>
              {formatMoney(itemTotal(item))}
            </Text>
          </li>
        ))}
      </ul>
    </div>
  );
}
