import { Alert, Group, Stack, Text } from '@mantine/core';
import { calculate, formatMoney } from './money';
import type { InvoiceValues } from './types';

export function Totals({ values }: { values: InvoiceValues }) {
  const totals = calculate(values);
  const row = (label: string, amount: number, strong = false) => (
    <Group justify="space-between" key={label}>
      <Text size="sm" fw={strong ? 700 : undefined}>
        {label}
      </Text>
      <Text
        size="sm"
        fw={strong ? 700 : undefined}
        c={strong ? 'var(--mantine-color-bright)' : undefined}
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {formatMoney(amount, values.currency)}
      </Text>
    </Group>
  );
  return (
    <Stack gap="xs">
      {row('Subtotal', totals.subtotal)}
      {totals.discount > 0 && row('Discount', -totals.discount)}
      {totals.tax.map(({ rate, amount }) => row(`Tax ${rate}%`, amount))}
      {totals.shipping > 0 && row('Shipping', totals.shipping)}
      {row('Total due', totals.total, true)}
      {totals.total <= 0 && (
        <Alert color="yellow" variant="default">
          Total due is zero or negative. You can still issue the invoice.
        </Alert>
      )}
    </Stack>
  );
}
