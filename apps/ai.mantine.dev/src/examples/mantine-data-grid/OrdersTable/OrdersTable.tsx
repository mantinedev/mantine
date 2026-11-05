import { useEffect, useMemo, useRef, useState } from 'react';
import type { PaginationState, RowSelectionState, SortingState } from '@tanstack/react-table';
import {
  Alert,
  Badge,
  Button,
  Checkbox,
  Group,
  Pill,
  Select,
  Stack,
  Text,
  TextInput,
  useModal,
  useModalCloseGuard,
} from '@mantine/core';
import { DataGrid, useDataGrid, type DataGridColumnDef } from '@mantine/data-grid';
import { DatePickerInput } from '@mantine/dates';
import { useDebouncedValue, useMediaQuery } from '@mantine/hooks';
import { readOrderQuery, writeOrderQuery } from './order-url';
import {
  queryOrders,
  STATUSES,
  updateOrders,
  type Order,
  type OrderQuery,
  type OrderResponse,
  type OrderStatus,
} from './orders-api';
import classes from './OrdersTable.module.css';

const EMPTY: Order[] = [];
const PAGE_SIZES = [10, 20, 25, 50, 100];
const SORT_OPTIONS = [
  { value: 'default', label: 'Default order' },
  { value: 'number:asc', label: 'Order number: ascending' },
  { value: 'number:desc', label: 'Order number: descending' },
  { value: 'total:asc', label: 'Total: lowest first' },
  { value: 'total:desc', label: 'Total: highest first' },
  { value: 'created:asc', label: 'Created: oldest first' },
  { value: 'created:desc', label: 'Created: newest first' },
];
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const STATUS_COLORS: Record<OrderStatus, string> = {
  pending: 'orange',
  paid: 'blue',
  shipped: 'teal',
  refunded: 'gray',
  cancelled: 'red',
};

function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge variant="dot" color={STATUS_COLORS[status]} size="sm" fw={400} tt="capitalize">
      {status}
    </Badge>
  );
}

const columns: DataGridColumnDef<Order>[] = [
  {
    accessorKey: 'number',
    header: 'Order',
    enableSorting: true,
    size: 128,
    cell: ({ row }) => <Text size="sm">{row.original.number}</Text>,
  },
  {
    accessorKey: 'customer',
    header: 'Customer',
    size: 218,
    cell: ({ row }) => (
      <div>
        <Text size="sm">{row.original.customer}</Text>
        <Text size="xs">{row.original.email}</Text>
      </div>
    ),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    size: 112,
    cell: ({ getValue }) => <StatusBadge status={getValue<OrderStatus>()} />,
  },
  { accessorKey: 'items', header: 'Items', size: 82, meta: { align: 'end' } },
  {
    accessorKey: 'total',
    header: 'Total',
    enableSorting: true,
    size: 112,
    meta: { align: 'end' },
    cell: ({ getValue }) => money.format(getValue<number>()),
  },
  {
    accessorKey: 'created',
    header: 'Created',
    enableSorting: true,
    size: 126,
    cell: ({ getValue }) =>
      new Date(`${getValue<string>()}T12:00:00`).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
  },
];

function ConfirmAction({
  ids,
  action,
  onCancel,
  onDone,
}: {
  ids: string[];
  action: 'ship' | 'refund';
  onCancel: () => void;
  onDone: (outcome: Awaited<ReturnType<typeof updateOrders>>) => void;
}) {
  const [pending, setPending] = useState(false);
  const submitted = useRef(false);
  useModalCloseGuard(() => !submitted.current);
  const label = action === 'ship' ? 'Mark as shipped' : 'Refund';

  async function submit() {
    if (submitted.current) {
      return;
    }
    submitted.current = true;
    setPending(true);
    try {
      onDone(await updateOrders(ids, action));
    } catch {
      submitted.current = false;
      setPending(false);
    }
  }

  return (
    <Stack gap="md">
      <Text size="sm">
        {label} {ids.length} selected {ids.length === 1 ? 'order' : 'orders'}? Ineligible orders
        will be skipped.
      </Text>
      <Group justify="flex-end">
        <Button variant="default" disabled={pending} onClick={onCancel}>
          Cancel
        </Button>
        <Button loading={pending} onClick={submit}>
          {label}
        </Button>
      </Group>
    </Stack>
  );
}

export function OrdersTable() {
  const [query, setQuery] = useState<OrderQuery>(() => readOrderQuery(''));
  const queryRef = useRef(query);
  const [debouncedSearch] = useDebouncedValue(query.search, 300);
  const [response, setResponse] = useState<OrderResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selection, setSelection] = useState<RowSelectionState>({});
  const [result, setResult] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const mobile = useMediaQuery('(max-width: 48em)');
  const modal = useModal({ closeOnClickOutside: false });

  useEffect(() => {
    if (window.location.search) {
      const next = readOrderQuery();
      queryRef.current = next;
      setQuery(next);
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const next = readOrderQuery();
      const current = queryRef.current;
      if (
        next.search !== current.search ||
        next.status !== current.status ||
        next.from !== current.from ||
        next.to !== current.to
      ) {
        setSelection({});
      }
      queryRef.current = next;
      setQuery(next);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    queryOrders({ ...query, search: debouncedSearch }, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          if (query.page > 0 && query.page * query.pageSize >= data.total) {
            const next = {
              ...query,
              page: Math.max(0, Math.ceil(data.total / query.pageSize) - 1),
            };
            queryRef.current = next;
            setQuery(next);
            writeOrderQuery(next, true);
            return;
          }
          setResponse(data);
          setError(null);
        }
      })
      .catch((reason: Error) => {
        if (!controller.signal.aborted) {
          setError(reason.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [
    query.page,
    query.pageSize,
    query.sort,
    query.desc,
    query.status,
    query.from,
    query.to,
    debouncedSearch,
    revision,
  ]);

  function change(
    patch: Partial<OrderQuery>,
    resetPage = false,
    resetSelection = false,
    replace = false
  ) {
    const current = queryRef.current;
    const next = { ...current, ...patch, page: resetPage ? 0 : (patch.page ?? current.page) };
    queryRef.current = next;
    setQuery(next);
    writeOrderQuery(next, replace);
    if (resetSelection) {
      setSelection({});
    }
    setResult(null);
  }

  const sorting: SortingState = query.sort ? [{ id: query.sort, desc: query.desc }] : [];
  const pagination: PaginationState = { pageIndex: query.page, pageSize: query.pageSize };
  const selectionEnabled = !loading && !error && query.search === debouncedSearch;
  const store = useDataGrid({
    data: response?.rows ?? EMPTY,
    columns,
    getRowId: (row) => row.id,
    manualSorting: true,
    enableMultiSort: false,
    sorting,
    onSortingChange: (updater) => {
      const next = typeof updater === 'function' ? updater(sorting) : updater;
      change(
        { sort: (next[0]?.id as OrderQuery['sort']) ?? null, desc: next[0]?.desc ?? false },
        true
      );
    },
    manualPagination: true,
    pagination,
    onPaginationChange: (updater) => {
      const next = typeof updater === 'function' ? updater(pagination) : updater;
      change({ page: next.pageIndex, pageSize: next.pageSize }, next.pageSize !== query.pageSize);
    },
    rowCount: response?.total ?? 0,
    rowSelection: selection,
    enableRowSelection: selectionEnabled,
    onRowSelectionChange: (updater) =>
      setSelection((current) => (typeof updater === 'function' ? updater(current) : updater)),
  });

  const selectedCount = Object.keys(selection).length;
  const statusOptions = useMemo(
    () =>
      STATUSES.map((status) => ({
        value: status,
        label: `${status[0].toUpperCase()}${status.slice(1)} · ${response?.counts[status] ?? 0}`,
      })),
    [response?.counts]
  );
  const range: [string | null, string | null] = [query.from, query.to];
  const chips = [
    query.search
      ? {
          key: 'search',
          label: `Search: ${query.search}`,
          clear: () => change({ search: '' }, true, true),
        }
      : null,
    query.status
      ? {
          key: 'status',
          label: `Status: ${query.status}`,
          clear: () => change({ status: null }, true, true),
        }
      : null,
    query.from || query.to
      ? {
          key: 'dates',
          label: `Created: ${query.from ?? 'Any'} – ${query.to ?? 'Any'}`,
          clear: () => change({ from: null, to: null }, true, true),
        }
      : null,
  ].filter((item) => item !== null);

  function confirmBulk(action: 'ship' | 'refund') {
    const ids = Object.keys(selection);
    const label = action === 'ship' ? 'Mark as shipped' : 'Refund';
    modal.open({
      title: `${label} orders`,
      children: (
        <ConfirmAction
          ids={ids}
          action={action}
          onCancel={modal.close}
          onDone={(outcome) => {
            setResult(
              `${outcome.updated} ${action === 'ship' ? 'shipped' : 'refunded'} · ${outcome.skipped} skipped`
            );
            setSelection({});
            setRevision((value) => value + 1);
            modal.close();
          }}
        />
      ),
    });
  }

  return (
    <div className={classes.page}>
      <Stack gap="md">
        <div className={classes.filters}>
          <TextInput
            label="Search orders"
            placeholder="Order number, customer or email"
            value={query.search}
            onChange={(event) => change({ search: event.currentTarget.value }, true, true, true)}
          />
          <Select
            label="Status"
            placeholder="All statuses"
            clearable
            data={statusOptions}
            value={query.status}
            onChange={(value) => change({ status: value as OrderStatus | null }, true, true)}
          />
          <DatePickerInput
            type="range"
            label="Created"
            placeholder="Date range"
            value={range}
            numberOfColumns={mobile ? 1 : 2}
            clearable
            onChange={([from, to]) => change({ from, to }, true, true)}
          />
          {mobile && (
            <Select
              label="Sort orders"
              data={SORT_OPTIONS}
              allowDeselect={false}
              value={query.sort ? `${query.sort}:${query.desc ? 'desc' : 'asc'}` : 'default'}
              onChange={(value) => {
                const [sort, direction] = (value ?? 'default').split(':');
                change(
                  {
                    sort: sort === 'default' ? null : (sort as OrderQuery['sort']),
                    desc: direction === 'desc',
                  },
                  true
                );
              }}
            />
          )}
        </div>

        {chips.length > 0 && (
          <Group gap="xs" aria-label="Active filters">
            {chips.map((chip) => (
              <Pill key={chip.key} withRemoveButton onRemove={chip.clear}>
                {chip.label}
              </Pill>
            ))}
            <Button
              size="compact-sm"
              variant="default"
              onClick={() => change({ search: '', status: null, from: null, to: null }, true, true)}
            >
              Clear all
            </Button>
          </Group>
        )}

        {error && (
          <Alert color="red" title="Could not load orders" role="alert">
            <Group justify="space-between">
              <Text size="sm">{error}</Text>
              <Button
                size="compact-sm"
                variant="default"
                onClick={() => setRevision((value) => value + 1)}
              >
                Retry
              </Button>
            </Group>
          </Alert>
        )}
        {result && (
          <Text size="sm" role="status">
            {result}
          </Text>
        )}

        <DataGrid
          store={store}
          loading={loading}
          loadingVariant="bar"
          listView={mobile ? 'cards' : false}
          renderListItem={({ row }) => (
            <Group justify="space-between" wrap="nowrap" className={classes.cardRow}>
              <Checkbox
                checked={row.getIsSelected()}
                disabled={!selectionEnabled}
                onChange={() => row.toggleSelected()}
                aria-label={`Select order ${row.original.number}`}
              />
              <div>
                <Text size="sm">{row.original.number}</Text>
                <Text size="xs">{row.original.customer}</Text>
                <StatusBadge status={row.original.status} />
              </div>
              <Text size="sm">{money.format(row.original.total)}</Text>
            </Group>
          )}
          emptyState={() => (
            <Stack align="center" gap="xs" py="xl">
              <Text size="sm">No orders match these filters</Text>
              <Button
                variant="default"
                onClick={() =>
                  change({ search: '', status: null, from: null, to: null }, true, true)
                }
              >
                Clear filters
              </Button>
            </Stack>
          )}
        >
          <DataGrid.Footer pageSizeOptions={PAGE_SIZES} />
        </DataGrid>
      </Stack>

      {selectedCount > 0 && (
        <div className={classes.selectionBar} role="region" aria-label="Bulk actions">
          <Text size="sm" fw={600}>
            {selectedCount} selected
          </Text>
          <Group gap="xs">
            <Button size="compact-sm" variant="default" onClick={() => setSelection({})}>
              Clear selection
            </Button>
            <Button size="compact-sm" variant="default" onClick={() => confirmBulk('refund')}>
              Refund
            </Button>
            <Button size="compact-sm" onClick={() => confirmBulk('ship')}>
              Mark as shipped
            </Button>
          </Group>
        </div>
      )}
    </div>
  );
}
