import dayjs from 'dayjs';
import { useEffect, useMemo, useRef, useState } from 'react';
import type {
  PaginationState,
  RowSelectionState,
  SortingState,
  Updater,
} from '@tanstack/react-table';
import { Badge, Button, ColorSwatch, Stack, Text, useModal } from '@mantine/core';
import { DataGrid, DataGridColumnDef, useDataGrid } from '@mantine/data-grid';
import { notifications } from '@mantine/notifications';
import { BULK_ACTIONS, BulkAction, BulkActionConfirm, pluralizeOrders } from './BulkActionConfirm';
import {
  ACTION_ALLOWED_STATUSES,
  Order,
  OrdersApi,
  ordersApi,
  OrderSortField,
  OrdersPage,
  OrderStatus,
  STATUS_LABELS,
} from './orders-api';
import { OrdersFilters } from './OrdersFilters/OrdersFilters';
import { hasActiveFilters, PAGE_SIZE_OPTIONS, useOrdersView } from './url-state';
import classes from './OrdersTable.module.css';

const EMPTY_ROWS: Order[] = [];

const STATUS_COLORS: Record<OrderStatus, string> = {
  pending: 'var(--mantine-color-gray-5)',
  paid: 'var(--mantine-color-blue-6)',
  shipped: 'var(--mantine-color-teal-6)',
  refunded: 'var(--mantine-color-orange-6)',
  cancelled: 'var(--mantine-color-red-6)',
};

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

const columns: DataGridColumnDef<Order>[] = [
  { accessorKey: 'number', header: 'Order', enableSorting: true, size: 130 },
  {
    accessorKey: 'customerName',
    header: 'Customer',
    size: 260,
    cell: ({ row }) => (
      <div className={classes.customer}>
        <Text size="sm" truncate>
          {row.original.customerName}
        </Text>
        <Text size="xs" truncate>
          {row.original.customerEmail}
        </Text>
      </div>
    ),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    size: 130,
    cell: ({ row }) => (
      <Badge
        variant="default"
        size="sm"
        leftSection={
          <ColorSwatch color={STATUS_COLORS[row.original.status]} size={8} withShadow={false} />
        }
      >
        {STATUS_LABELS[row.original.status]}
      </Badge>
    ),
  },
  { accessorKey: 'items', header: 'Items', size: 90, meta: { align: 'end' } },
  {
    accessorKey: 'total',
    header: 'Total',
    enableSorting: true,
    size: 120,
    meta: { align: 'end' },
    cell: ({ row }) => currency.format(row.original.total),
  },
  {
    accessorKey: 'createdAt',
    header: 'Created',
    enableSorting: true,
    size: 140,
    cell: ({ row }) => dayjs(row.original.createdAt).format('MMM D, YYYY'),
  },
];

function resolveUpdater<T>(updater: Updater<T>, current: T): T {
  return typeof updater === 'function' ? (updater as (value: T) => T)(current) : updater;
}

interface OrdersTableProps {
  /** Orders API, the shared mock API by default */
  api?: OrdersApi;
}

export function OrdersTable({ api = ordersApi }: OrdersTableProps) {
  const { view, updateView } = useOrdersView();
  const [response, setResponse] = useState<OrdersPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  // Selected rows can be on pages that are no longer loaded; remember every order seen
  const knownOrders = useRef(new Map<string, Order>());
  const modal = useModal();

  const queryKey = JSON.stringify({
    page: view.page,
    pageSize: view.pageSize,
    sort: view.sort,
    status: view.status,
    createdFrom: view.createdFrom,
    createdTo: view.createdTo,
    search: view.search,
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .fetchOrders(JSON.parse(queryKey))
      .then((page) => {
        if (active) {
          page.rows.forEach((order) => knownOrders.current.set(order.id, order));
          setResponse(page);
          setError(null);
        }
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(reason instanceof Error ? reason.message : String(reason));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [api, queryKey, reloadKey]);

  // A shared link can point past the last page once the data has changed
  useEffect(() => {
    if (response && response.rows.length === 0 && response.total > 0 && view.page > 1) {
      updateView({ page: Math.ceil(response.total / view.pageSize) }, { replace: true });
    }
  }, [response]);

  const filterKey = `${view.search}|${view.status}|${view.createdFrom}|${view.createdTo}`;
  const previousFilterKey = useRef(filterKey);
  useEffect(() => {
    if (previousFilterKey.current !== filterKey) {
      previousFilterKey.current = filterKey;
      setRowSelection({});
    }
  }, [filterKey]);

  const sorting = useMemo<SortingState>(
    () => [{ id: view.sort.field, desc: view.sort.direction === 'desc' }],
    [view.sort.field, view.sort.direction]
  );
  const pagination = useMemo<PaginationState>(
    () => ({ pageIndex: view.page - 1, pageSize: view.pageSize }),
    [view.page, view.pageSize]
  );

  const store = useDataGrid({
    data: error ? EMPTY_ROWS : (response?.rows ?? EMPTY_ROWS),
    columns,
    getRowId: (row) => row.id,
    manualSorting: true,
    enableSortingRemoval: false,
    enableMultiSort: false,
    sorting,
    onSortingChange: (updater) => {
      const [next] = resolveUpdater(updater, sorting);
      if (next) {
        updateView({
          sort: { field: next.id as OrderSortField, direction: next.desc ? 'desc' : 'asc' },
        });
      }
    },
    manualPagination: true,
    pagination,
    onPaginationChange: (updater) => {
      const next = resolveUpdater(updater, pagination);
      if (next.pageSize !== pagination.pageSize) {
        updateView({ pageSize: next.pageSize });
      } else if (next.pageIndex !== pagination.pageIndex) {
        updateView({ page: next.pageIndex + 1 });
      }
    },
    rowCount: response?.total ?? 0,
    rowSelection,
    onRowSelectionChange: setRowSelection,
  });

  const filtered = hasActiveFilters(view);
  const clearFilters = () =>
    updateView({ search: '', status: null, createdFrom: null, createdTo: null });
  const reload = () => setReloadKey((key) => key + 1);
  const selectedIds = Object.keys(rowSelection);

  const runAction = async (action: BulkAction, ids: string[]) => {
    const result = await (action === 'ship' ? api.markAsShipped(ids) : api.refund(ids));
    const config = BULK_ACTIONS[action];
    modal.close();
    setRowSelection({});
    reload();
    notifications.show({
      title: config.done(pluralizeOrders(result.updated.length)),
      message:
        result.skipped.length > 0
          ? `${pluralizeOrders(result.skipped.length)} skipped. ${config.rule}`
          : 'No orders skipped',
    });
  };

  const openAction = (action: BulkAction) => {
    const allowed = ACTION_ALLOWED_STATUSES[action];
    // Orders the table has not seen are left to the server to check
    const eligibleCount = selectedIds.filter((id) => {
      const order = knownOrders.current.get(id);
      return !order || allowed.includes(order.status);
    }).length;

    modal.open({
      title: BULK_ACTIONS[action].title,
      children: (
        <BulkActionConfirm
          action={action}
          selectedCount={selectedIds.length}
          eligibleCount={eligibleCount}
          onConfirm={() => runAction(action, selectedIds)}
        />
      ),
    });
  };

  return (
    <Stack>
      <OrdersFilters
        view={view}
        statusCounts={response?.statusCounts ?? null}
        onChange={updateView}
      />

      <DataGrid
        store={store}
        highlightOnHover
        loading={loading}
        loadingVariant="bar"
        labels={{ selectionBarSelected: `${pluralizeOrders(selectedIds.length)} selected` }}
        emptyState={
          error ? (
            <Stack align="center" gap="xs" py="xl">
              <Text fw={500}>Could not load orders</Text>
              <Text size="sm">{error}</Text>
              <Button variant="default" onClick={reload}>
                Retry
              </Button>
            </Stack>
          ) : filtered ? (
            <Stack align="center" gap="xs" py="xl">
              <Text fw={500}>No orders match the filters</Text>
              <Text size="sm">Try another search or remove some filters.</Text>
              <Button variant="default" onClick={clearFilters}>
                Clear filters
              </Button>
            </Stack>
          ) : (
            <Stack align="center" gap="xs" py="xl">
              <Text fw={500}>No orders yet</Text>
            </Stack>
          )
        }
      >
        <DataGrid.SelectionBar floating>
          <Button
            size={store.getControlSize()}
            variant="default"
            onClick={() => openAction('ship')}
          >
            {BULK_ACTIONS.ship.label}
          </Button>
          <Button
            size={store.getControlSize()}
            variant="default"
            onClick={() => openAction('refund')}
          >
            {BULK_ACTIONS.refund.label}
          </Button>
        </DataGrid.SelectionBar>
        <DataGrid.Footer pageSizeOptions={PAGE_SIZE_OPTIONS} />
      </DataGrid>
    </Stack>
  );
}
