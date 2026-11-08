import dayjs from 'dayjs';
import { IconCircleCheckFilled } from '@tabler/icons-react';
import { BarChart } from '@mantine/charts';
import { Avatar, Group, Progress, Surface, Text, Title } from '@mantine/core';
import { coffeeById } from '../../../data/catalog';
import type { RoastBatch, RoastedDay } from '../../../data/types';
import { formatNumber } from '../../../lib/format';
import classes from './RoastPlan.module.css';

interface RoastPlanProps {
  batches: RoastBatch[];
  roastedThisWeek: RoastedDay[];
}

function BatchRow({ batch }: { batch: RoastBatch }) {
  const coffee = coffeeById.get(batch.coffeeId);
  const done = batch.roastedKg >= batch.targetKg;
  const percent = Math.min(100, (batch.roastedKg / batch.targetKg) * 100);

  return (
    <li className={classes.batch}>
      <Group justify="space-between" wrap="nowrap" gap="sm">
        <div className={classes.coffee}>
          <Text size="sm" className={classes.name} truncate>
            {coffee?.name}
          </Text>
          <Group gap={6} wrap="nowrap">
            <Avatar name={batch.roaster} color="initials" size={18} />
            <Text size="xs" truncate>
              {batch.roaster} · {coffee?.roastLevel} roast
            </Text>
          </Group>
        </div>
        <Group gap={4} wrap="nowrap" className={classes.weight}>
          {done && (
            <IconCircleCheckFilled
              size={16}
              color="var(--mantine-color-green-text)"
              aria-label="Finished"
            />
          )}
          <Text size="sm" className={classes.kg}>
            {formatNumber(batch.roastedKg)} / {batch.targetKg} kg
          </Text>
        </Group>
      </Group>
      <Progress
        value={percent}
        color={done ? 'green' : 'brand'}
        size="sm"
        mt={6}
        aria-label={`${coffee?.name}: ${formatNumber(batch.roastedKg)} of ${batch.targetKg} kg roasted`}
      />
    </li>
  );
}

export function RoastPlan({ batches, roastedThisWeek }: RoastPlanProps) {
  const roasted = batches.reduce((sum, batch) => sum + batch.roastedKg, 0);
  const target = batches.reduce((sum, batch) => sum + batch.targetKg, 0);
  const chartData = roastedThisWeek.map((day) => ({
    day: dayjs(day.date).format('ddd'),
    kg: dayjs(day.date).isAfter(dayjs(), 'day') ? null : day.kg,
  }));
  const weekTotal = roastedThisWeek.reduce((sum, day) => sum + day.kg, 0);

  return (
    <Surface
      withBorder
      component="section"
      className={classes.panel}
      aria-labelledby="roast-plan-title"
    >
      <div className={classes.header}>
        <Title order={2} id="roast-plan-title">
          Today&apos;s roast plan
        </Title>
        <Text size="sm">
          {dayjs().format('dddd D MMMM')} · {formatNumber(roasted)} of {target} kg roasted
        </Text>
      </div>

      <div className={classes.content}>
        {batches.length === 0 ? (
          <Text size="sm">No open orders to roast for.</Text>
        ) : (
          <ul className={classes.batches}>
            {batches.map((batch) => (
              <BatchRow key={batch.id} batch={batch} />
            ))}
          </ul>
        )}

        <div className={classes.chart}>
          <Group justify="space-between" align="baseline" gap="xs">
            <Title order={3}>Roasted this week</Title>
            <Text size="xs">{formatNumber(weekTotal)} kg so far</Text>
          </Group>
          <BarChart
            h={160}
            mt="sm"
            data={chartData}
            dataKey="day"
            series={[{ name: 'kg', label: 'Roasted', color: 'brand' }]}
            unit=" kg"
            gridAxis="y"
            tickLine="none"
            withYAxis={false}
            maxBarWidth={24}
            barProps={{ radius: [4, 4, 0, 0] }}
            tooltipAnimationDuration={150}
            aria-label="Kilograms roasted per day this week"
          />
        </div>
      </div>
    </Surface>
  );
}
