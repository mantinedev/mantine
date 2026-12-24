import type { Order, OrderStatus } from '../../../data/types';

export type OrdersTab = 'all' | 'to-roast' | 'ready' | 'shipped' | 'cancelled';

export const TABS: { value: OrdersTab; label: string; statuses: OrderStatus[] | null }[] = [
  { value: 'all', label: 'All', statuses: null },
  { value: 'to-roast', label: 'To roast', statuses: ['new', 'roasting'] },
  { value: 'ready', label: 'Ready to ship', statuses: ['packed'] },
  { value: 'shipped', label: 'Shipped', statuses: ['shipped'] },
  { value: 'cancelled', label: 'Cancelled', statuses: ['cancelled'] },
];

export const ordersInTab = (orders: Order[], tab: OrdersTab) => {
  const statuses = TABS.find((item) => item.value === tab)?.statuses;
  return statuses ? orders.filter((order) => statuses.includes(order.status)) : orders;
};
