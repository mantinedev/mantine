import { Text } from '@mantine/core';
import { formatKg, formatMoney } from '../../../../lib/format';
import type { NewOrderFormType } from '../types';
import { lineKg, lineTotal } from '../validation';
import classes from './OrderSummary.module.css';

export function OrderSummary({ form }: { form: NewOrderFormType }) {
  const items = form.useWatchValue('items');
  const weight = items.reduce((sum, item) => sum + lineKg(item), 0);
  const total = items.reduce((sum, item) => sum + (lineTotal(item) ?? 0), 0);

  return (
    <dl className={classes.summary} aria-live="polite">
      <div className={classes.row}>
        <Text component="dt" size="sm">
          Total weight
        </Text>
        <Text component="dd" size="sm" className={classes.value}>
          {formatKg(weight)}
        </Text>
      </div>
      <div className={classes.row}>
        <Text component="dt" size="sm">
          Total price
        </Text>
        <Text component="dd" size="lg" className={classes.total}>
          {formatMoney(total)}
        </Text>
      </div>
    </dl>
  );
}
