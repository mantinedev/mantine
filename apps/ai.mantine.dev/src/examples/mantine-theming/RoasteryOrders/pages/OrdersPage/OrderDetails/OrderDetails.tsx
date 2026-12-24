import { IconMail } from '@tabler/icons-react';
import { Anchor, Button, Divider, Group, Stack, Text, Timeline, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { StatusBadge } from '../../../components/StatusBadge/StatusBadge';
import { cafeById, STATUS_META } from '../../../data/catalog';
import { formatDate, formatDateTime } from '../../../lib/dates';
import { formatKg, formatMoney } from '../../../lib/format';
import {
  bagLabel,
  coffeeName,
  itemKg,
  itemTotal,
  NEXT_STEP,
  orderKg,
  orderTotal,
  unitPrice,
} from '../../../lib/orders';
import { useOrderUi } from '../../../state/OrderUiContext';
import { useRoastery, useRoasteryActions } from '../../../state/RoasteryContext';
import classes from './OrderDetails.module.css';

export function OrderDetails({ orderId }: { orderId: string }) {
  const { data } = useRoastery();
  const { setStatus } = useRoasteryActions();
  const { confirmCancel } = useOrderUi();
  const order = data.orders.find((item) => item.id === orderId);

  if (!order) {
    return (
      <Text size="sm">This order belongs to the other roastery. Switch roasteries to see it.</Text>
    );
  }

  const cafe = cafeById.get(order.cafeId);
  const nextStep = NEXT_STEP[order.status];
  const history = [...order.history].reverse();

  const advance = () => {
    if (!nextStep) {
      return;
    }
    setStatus([order.id], nextStep.status);
    notifications.show({
      title: `${order.number} is ${STATUS_META[nextStep.status].label.toLowerCase()}`,
      message: cafe?.name,
    });
  };

  return (
    <Stack gap="lg">
      <Group justify="space-between" wrap="nowrap" align="flex-start">
        <Text size="sm">Ships {formatDate(order.shipDate)}</Text>
        <StatusBadge status={order.status} size="md" />
      </Group>

      {nextStep && (
        <Group gap="xs" grow>
          <Button onClick={advance}>{nextStep.label}</Button>
          <Button variant="default" onClick={() => confirmCancel(order)}>
            Cancel order
          </Button>
        </Group>
      )}

      <section className={classes.section}>
        <Title order={3}>Café</Title>
        <div>
          <Text size="sm" className={classes.strong}>
            {cafe?.name}
          </Text>
          <Text size="sm">{cafe?.city}</Text>
        </div>
        <div>
          <Text size="sm">{cafe?.contact}</Text>
          <Anchor size="sm" href={`mailto:${cafe?.email}`} className={classes.email}>
            <IconMail size={14} />
            {cafe?.email}
          </Anchor>
        </div>
      </section>

      <Divider />

      <section className={classes.section}>
        <Title order={3}>Items</Title>
        <div className={classes.items}>
          {order.items.map((item) => (
            <div key={item.id} className={classes.itemRow}>
              <div className={classes.itemText}>
                <Text size="sm" className={classes.strong} truncate>
                  {coffeeName(item.coffeeId)}
                </Text>
                <Text size="xs">
                  {item.quantity} × {bagLabel(item.bagSize)} at{' '}
                  {formatMoney(unitPrice(item.coffeeId, item.bagSize))} · {formatKg(itemKg(item))}
                </Text>
              </div>
              <Text size="sm" className={classes.amount}>
                {formatMoney(itemTotal(item))}
              </Text>
            </div>
          ))}
          <div className={classes.totalRow}>
            <div className={classes.itemText}>
              <Text size="sm" className={classes.strong}>
                Total
              </Text>
              <Text size="xs">{formatKg(orderKg(order))} of coffee</Text>
            </div>
            <Text size="lg" className={classes.total}>
              {formatMoney(orderTotal(order))}
            </Text>
          </div>
        </div>
      </section>

      <Divider />

      <section className={classes.section}>
        <Title order={3}>Notes</Title>
        <Text size="sm">{order.notes || 'No notes for this order.'}</Text>
      </section>

      <Divider />

      <section className={classes.section}>
        <Title order={3}>Status history</Title>
        <Timeline active={0} bulletSize={14} lineWidth={2}>
          {history.map((change) => (
            <Timeline.Item
              key={`${change.status}-${change.at}`}
              title={STATUS_META[change.status].label}
            >
              <Text size="xs">
                {formatDateTime(change.at)} · {change.by}
              </Text>
            </Timeline.Item>
          ))}
        </Timeline>
      </section>
    </Stack>
  );
}
