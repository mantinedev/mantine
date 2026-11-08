import { useMemo } from 'react';
import { Sparkline } from '@mantine/charts';
import {
  SimpleGrid,
  Stat,
  Surface,
  useMatches,
  type MantineSize,
  type StatProps,
} from '@mantine/core';
import type { Order } from '../../../data/types';
import { formatMoney, formatNumber } from '../../../lib/format';
import { computeStats, percentChange, type StatData } from './stats';
import classes from './StatCards.module.css';

const wholePounds = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'GBP',
  maximumFractionDigits: 0,
});

const VALUE_PROPS: Record<StatData['kind'], Partial<StatProps>> = {
  count: { decimalScale: 0 },
  kg: { suffix: ' kg', decimalScale: 1 },
  money: { formatter: (value) => wholePounds.format(Number(value)) },
};

function formatDiff(stat: StatData) {
  if (stat.kind === 'count') {
    const delta = stat.value - stat.previous;
    return `${delta > 0 ? '+' : ''}${delta} ${stat.comparison}`;
  }
  const delta = percentChange(stat.value, stat.previous);
  return `${delta > 0 ? '+' : ''}${delta.toFixed(1)}% ${stat.comparison}`;
}

function previousLabel(stat: StatData) {
  if (stat.kind === 'money') {
    return formatMoney(stat.previous);
  }
  if (stat.kind === 'kg') {
    return `${formatNumber(stat.previous)} kg`;
  }
  return String(stat.previous);
}

export function StatCards({ orders }: { orders: Order[] }) {
  const stats = useMemo(() => computeStats(orders), [orders]);
  const size = useMatches<MantineSize>({ base: 'sm', sm: 'md' });

  return (
    <SimpleGrid cols={{ base: 2, lg: 4 }} spacing={{ base: 'xs', sm: 'md' }}>
      {stats.map((stat) => (
        <Surface key={stat.key} withBorder className={classes.card}>
          <Stat
            label={stat.label}
            size={size}
            value={stat.value}
            thousandSeparator=","
            {...VALUE_PROPS[stat.kind]}
            diff={
              stat.kind === 'count'
                ? stat.value - stat.previous
                : percentChange(stat.value, stat.previous)
            }
            diffFormatter={() => formatDiff(stat)}
            diffLabels={{
              increase: `, up from ${previousLabel(stat)}`,
              decrease: `, down from ${previousLabel(stat)}`,
              neutral: ', no change',
            }}
          />
          <Sparkline
            className={classes.trend}
            h={32}
            data={stat.trend}
            curveType="monotone"
            color="brand"
            fillOpacity={0.25}
            strokeWidth={2}
            aria-hidden
          />
        </Surface>
      ))}
    </SimpleGrid>
  );
}
