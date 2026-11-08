import { IconCalendarPlus, IconCheck } from '@tabler/icons-react';
import { Button, Group, Stack, Text, ThemeIcon, Title } from '@mantine/core';
import { DATE_LABEL, formatNok } from '../../../data/event';
import { downloadIcs } from '../../../lib/ics';
import type { Order } from '../types';
import classes from './Confirmation.module.css';

interface ConfirmationProps {
  order: Order;
  onDone: () => void;
}

export function Confirmation({ order, onDone }: ConfirmationProps) {
  const people = order.quantity * order.ticket.people;

  return (
    <Stack gap="lg" align="center" className={classes.root} py="md">
      <ThemeIcon color="green" radius="xl" size={56} autoContrast aria-hidden>
        <IconCheck size={30} stroke={2.2} />
      </ThemeIcon>
      <div>
        <Title order={3} className={classes.title}>
          You’re going to Northbound
        </Title>
        <Text mt="xs">
          Tickets and the receipt are on their way to {order.attendees[0].email}. See you on{' '}
          {DATE_LABEL}.
        </Text>
      </div>

      <Stack gap={6} className={classes.details}>
        <div className={classes.row}>
          <span className={classes.label}>Order number</span>
          <span className={classes.number}>{order.number}</span>
        </div>
        <div className={classes.row}>
          <span className={classes.label}>Tickets</span>
          <span className={classes.value}>
            {order.quantity} × {order.ticket.name}
          </span>
        </div>
        <div className={classes.row}>
          <span className={classes.label}>Attendees</span>
          <span className={classes.value}>{people}</span>
        </div>
        <div className={classes.row}>
          <span className={classes.label}>Paid, incl. VAT</span>
          <span className={classes.value}>{formatNok(order.total)}</span>
        </div>
      </Stack>

      <Group justify="center" gap="sm">
        <Button variant="default" onClick={onDone}>
          Done
        </Button>
        <Button
          leftSection={<IconCalendarPlus size={18} stroke={1.8} />}
          onClick={() => downloadIcs(order.number)}
        >
          Add to calendar
        </Button>
      </Group>
    </Stack>
  );
}
