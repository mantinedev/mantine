import type { DataGridColumnDef, DataGridFilterFn, DataGridSortFn } from '@mantine/data-grid';
import { StatusBadge } from '../../../components/StatusBadge/StatusBadge';
import type { Order, OrderStatus } from '../../../data/types';
import { formatRelativeDay } from '../../../lib/dates';
import { formatKg, formatMoney } from '../../../lib/format';
import { cafeName, itemsSummary, orderKg, orderTotal } from '../../../lib/orders';
import { OrderRowActions } from './OrderRowActions';

const STATUS_ORDER: OrderStatus[] = ['new', 'roasting', 'packed', 'shipped', 'cancelled'];

export type ShipDateRange = [string | null, string | null];

const shipDateInRange: DataGridFilterFn<Order> = (row, columnId, value: ShipDateRange) => {
  const date = row.getValue<string>(columnId);
  const [from, to] = value;
  return (!from || date >= from) && (!to || date <= to);
};

const byStatus: DataGridSortFn<Order> = (a, b) =>
  STATUS_ORDER.indexOf(a.original.status) - STATUS_ORDER.indexOf(b.original.status);

export const ORDER_COLUMNS: DataGridColumnDef<Order>[] = [
  { accessorKey: 'number', header: 'Order', size: 100, enableSorting: true },
  {
    id: 'cafe',
    accessorFn: (order) => cafeName(order.cafeId),
    header: 'Café',
    size: 180,
    minSize: 160,
    enableSorting: true,
    filterFn: 'arrHas',
  },
  {
    id: 'items',
    accessorFn: itemsSummary,
    header: 'Items',
    size: 230,
    enableGlobalFilter: false,
  },
  {
    id: 'weight',
    accessorFn: orderKg,
    header: 'Weight',
    size: 92,
    enableSorting: true,
    enableGlobalFilter: false,
    meta: { align: 'end' },
    cell: ({ getValue }) => formatKg(getValue<number>()),
  },
  {
    id: 'total',
    accessorFn: orderTotal,
    header: 'Total',
    size: 100,
    enableSorting: true,
    enableGlobalFilter: false,
    meta: { align: 'end' },
    cell: ({ getValue }) => formatMoney(getValue<number>()),
  },
  {
    accessorKey: 'shipDate',
    header: 'Ship date',
    size: 108,
    enableSorting: true,
    sortFn: 'text',
    enableGlobalFilter: false,
    filterFn: shipDateInRange,
    cell: ({ getValue }) => formatRelativeDay(getValue<string>()),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    size: 112,
    enableSorting: true,
    sortFn: byStatus,
    enableGlobalFilter: false,
    cell: ({ getValue }) => <StatusBadge status={getValue<OrderStatus>()} />,
  },
  {
    id: 'actions',
    meta: { type: 'actions', label: 'Actions' },
    size: 52,
    cell: ({ row }) => <OrderRowActions order={row.original} />,
  },
];
