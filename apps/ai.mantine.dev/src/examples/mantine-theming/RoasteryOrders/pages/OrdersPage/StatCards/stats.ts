import dayjs, { type Dayjs } from 'dayjs';
import type { Order } from '../../../data/types';
import {
  isInRange,
  isSunday,
  nextShipDay,
  planningWeekStart,
  toDateString,
  today,
} from '../../../lib/dates';
import { isOpen, orderKg, orderTotal, statusAt } from '../../../lib/orders';

export interface StatData {
  key: string;
  label: string;
  value: number;
  previous: number;
  /** Daily values, oldest first */
  trend: number[];
  kind: 'count' | 'kg' | 'money';
  comparison: string;
}

const TREND_DAYS = 21;

const notCancelled = (order: Order) => order.status !== 'cancelled';

export const percentChange = (value: number, previous: number) =>
  previous === 0 ? (value === 0 ? 0 : 100) : ((value - previous) / previous) * 100;

function dailySeries(end: Dayjs, getValue: (day: Dayjs) => number) {
  return Array.from({ length: TREND_DAYS }, (_, index) =>
    end.subtract(TREND_DAYS - 1 - index, 'day')
  )
    .filter((day) => !isSunday(day))
    .map(getValue);
}

export function computeStats(orders: Order[]): StatData[] {
  const now = dayjs();
  const week = planningWeekStart();
  const previousWeek = week.subtract(7, 'day');
  const shipDay = nextShipDay(today());
  const weekEnd = week.add(6, 'day');

  const shipping = (day: Dayjs) =>
    orders.filter((order) => notCancelled(order) && order.shipDate === toDateString(day));
  const inWeek = (start: Dayjs) =>
    orders.filter((order) => notCancelled(order) && isInRange(order.shipDate, start, 7));
  const sum = (list: Order[], value: (order: Order) => number) =>
    list.reduce((total, order) => total + value(order), 0);

  const openAt = (moment: Dayjs) => {
    const iso = moment.toISOString();
    return orders.filter((order) => {
      const status = statusAt(order, iso);
      return status !== null && isOpen(status);
    }).length;
  };

  return [
    {
      key: 'open',
      label: 'Open orders',
      value: orders.filter((order) => isOpen(order.status)).length,
      previous: openAt(now.subtract(7, 'day')),
      trend: dailySeries(today(), (day) => openAt(day.isSame(today(), 'day') ? now : day.hour(17))),
      kind: 'count',
      comparison: 'vs a week ago',
    },
    {
      key: 'kg',
      label: 'To roast this week',
      value: sum(inWeek(week), orderKg),
      previous: sum(inWeek(previousWeek), orderKg),
      trend: dailySeries(weekEnd, (day) => sum(shipping(day), orderKg)),
      kind: 'kg',
      comparison: 'vs last week',
    },
    {
      key: 'shipping',
      label: shipDay.isSame(today(), 'day')
        ? 'Shipping today'
        : `Shipping ${shipDay.format('dddd')}`,
      value: shipping(shipDay).length,
      previous: shipping(shipDay.subtract(7, 'day')).length,
      trend: dailySeries(shipDay, (day) => shipping(day).length),
      kind: 'count',
      comparison: `vs last ${shipDay.format('dddd')}`,
    },
    {
      key: 'revenue',
      label: 'Revenue this week',
      value: sum(inWeek(week), orderTotal),
      previous: sum(inWeek(previousWeek), orderTotal),
      trend: dailySeries(weekEnd, (day) => sum(shipping(day), orderTotal)),
      kind: 'money',
      comparison: 'vs last week',
    },
  ];
}
