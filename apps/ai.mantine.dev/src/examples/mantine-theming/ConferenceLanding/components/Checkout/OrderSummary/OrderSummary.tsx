import { Divider, Stack } from '@mantine/core';
import { formatNok } from '../../../data/event';
import type { Ticket } from '../../../data/tickets';
import { calculateTotals, getPromoRate, toQuantity } from '../pricing';
import type { CheckoutFormType } from '../types';
import classes from './OrderSummary.module.css';

interface OrderSummaryProps {
  form: CheckoutFormType;
  ticket: Ticket;
  maxQuantity: number;
}

export function OrderSummary({ form, ticket, maxQuantity }: OrderSummaryProps) {
  const quantity = toQuantity(form.useWatchValue('quantity'), maxQuantity);
  const promoCode = form.useWatchValue('promoCode');
  const totals = calculateTotals(ticket.price, quantity, promoCode);
  const rate = getPromoRate(promoCode);

  return (
    <Stack gap={6} className={classes.root} aria-live="polite" aria-label="Order summary">
      <div className={classes.row}>
        <span>
          Subtotal, {quantity} × {ticket.name}
        </span>
        <span className={classes.value}>{formatNok(totals.subtotal)}</span>
      </div>
      <div className={classes.row}>
        <span>
          {rate ? `Discount, ${promoCode.trim().toUpperCase()} (${rate * 100}%)` : 'Discount'}
        </span>
        <span className={classes.value}>
          {totals.discount ? `−${formatNok(totals.discount)}` : formatNok(0)}
        </span>
      </div>
      <div className={classes.row}>
        <span>VAT 25%</span>
        <span className={classes.value}>{formatNok(totals.vat)}</span>
      </div>
      <Divider variant="dashed" my={4} />
      <div className={classes.row}>
        <span className={classes.totalLabel}>Total</span>
        <span className={classes.total}>{formatNok(totals.total)}</span>
      </div>
    </Stack>
  );
}
