import { STATUS_META } from '../data/catalog';
import type { Order } from '../data/types';
import { cafeName, itemLabel, orderKg, orderTotal } from './orders';

const escape = (value: string | number) => {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export function ordersToCsv(orders: Order[]) {
  const header = [
    'Order',
    'Café',
    'Items',
    'Weight (kg)',
    'Total (GBP)',
    'Ship date',
    'Status',
    'Notes',
  ];
  const rows = orders.map((order) => [
    order.number,
    cafeName(order.cafeId),
    order.items.map(itemLabel).join('; '),
    orderKg(order).toFixed(2),
    orderTotal(order).toFixed(2),
    order.shipDate,
    STATUS_META[order.status].label,
    order.notes,
  ]);
  return [header, ...rows].map((row) => row.map(escape).join(',')).join('\n');
}

export function downloadCsv(fileName: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${fileName}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
