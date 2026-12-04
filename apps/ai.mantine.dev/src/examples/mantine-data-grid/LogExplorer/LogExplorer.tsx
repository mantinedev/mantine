import { useMemo, useRef, useState } from 'react';
import { IconCopy } from '@tabler/icons-react';
import type { Row } from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Badge, Button, Group, MultiSelect, Stack, Text, TextInput } from '@mantine/core';
import {
  DataGrid,
  type DataGridColumnDef,
  type DataGridFeatures,
  useDataGrid,
  useDataGridState,
} from '@mantine/data-grid';
import { useDebouncedValue, useMediaQuery } from '@mantine/hooks';
import {
  formatTimestamp,
  generateLogs,
  LEVELS,
  SERVICES,
  type LogEntry,
  type LogLevel,
} from './log-data';
import { typoTolerantFilter } from './search';
import classes from './LogExplorer.module.css';

const INITIAL_LOGS = generateLogs();
const LAYOUT_KEY = 'log-explorer-layout-v1';
const PERSISTED_LAYOUT: ('columnVisibility' | 'columnOrder' | 'columnSizing')[] = [
  'columnVisibility',
  'columnOrder',
  'columnSizing',
];
const LEVEL_COLORS: Record<LogLevel, string> = {
  debug: 'gray',
  info: 'blue',
  warn: 'orange',
  error: 'red',
};

const columns: DataGridColumnDef<LogEntry>[] = [
  {
    accessorKey: 'timestamp',
    header: 'Timestamp',
    size: 185,
    minSize: 160,
    enableSorting: true,
    sortDescFirst: true,
    enableGlobalFilter: false,
    cell: ({ getValue }) => (
      <span className={classes.timestamp}>{formatTimestamp(getValue<string>())}</span>
    ),
  },
  {
    accessorKey: 'level',
    header: 'Level',
    size: 90,
    minSize: 75,
    filterFn: 'arrHas',
    enableGlobalFilter: false,
    cell: ({ getValue }) => (
      <Badge variant="dot" color={LEVEL_COLORS[getValue<LogLevel>()]} size="sm">
        {getValue<string>()}
      </Badge>
    ),
  },
  {
    accessorKey: 'service',
    header: 'Service',
    size: 126,
    minSize: 95,
    filterFn: 'arrHas',
    enableGlobalFilter: false,
  },
  {
    accessorKey: 'message',
    header: 'Message',
    size: 380,
    minSize: 200,
    enableGlobalFilter: true,
    cell: ({ getValue }) => (
      <Text size="sm" truncate className={classes.message}>
        {getValue<string>()}
      </Text>
    ),
  },
  {
    accessorKey: 'requestId',
    header: 'Request ID',
    size: 155,
    minSize: 125,
    enableGlobalFilter: true,
  },
  {
    accessorKey: 'duration',
    header: 'Duration',
    size: 125,
    minSize: 105,
    enableSorting: true,
    enableGlobalFilter: false,
    meta: { align: 'end' },
    cell: ({ getValue }) => `${getValue<number>()} ms`,
  },
];

function ExpandedLog({ log }: { log: LogEntry }) {
  const [copied, setCopied] = useState(false);
  const json = JSON.stringify(log.payload, null, 2);
  async function copy() {
    await navigator.clipboard.writeText(json);
    setCopied(true);
  }
  return (
    <div className={classes.expanded}>
      <Group
        justify="space-between"
        align="flex-start"
        gap="sm"
        wrap="nowrap"
        className={classes.expandedHeader}
      >
        <div className={classes.expandedMessage}>
          <Text size="xs">Full message · {log.requestId}</Text>
          <Text size="sm">{log.message}</Text>
        </div>
        <Button
          variant="default"
          size="xs"
          leftSection={<IconCopy size={14} />}
          onClick={copy}
          aria-label={`Copy JSON for ${log.requestId}`}
          className={classes.copyButton}
        >
          {copied ? 'Copied' : 'Copy JSON'}
        </Button>
      </Group>
      <pre className={classes.json}>{json}</pre>
    </div>
  );
}

function MobileLogs({ rows }: { rows: Row<DataGridFeatures, LogEntry>[] }) {
  const viewport = useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => viewport.current,
    estimateSize: () => 124,
    overscan: 8,
    getItemKey: (index) => rows[index].id,
  });
  return (
    <div className={classes.mobileViewport} ref={viewport} role="list" aria-label="Log entries">
      <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
        {virtualizer.getVirtualItems().map((item) => {
          const row = rows[item.index];
          const log = row.original;
          return (
            <div
              key={row.id}
              data-index={item.index}
              ref={virtualizer.measureElement}
              role="listitem"
              className={classes.mobileRow}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                transform: `translateY(${item.start}px)`,
              }}
            >
              <Group justify="space-between" gap="xs" wrap="nowrap">
                <Text size="xs" className={classes.timestamp}>
                  {formatTimestamp(log.timestamp)}
                </Text>
                <Badge variant="dot" color={LEVEL_COLORS[log.level]} size="sm">
                  {log.level}
                </Badge>
              </Group>
              <Text size="sm" truncate>
                {log.message}
              </Text>
              <Group justify="space-between" gap="xs" wrap="nowrap">
                <Text size="xs">
                  {log.service} · {log.requestId}
                </Text>
                <Text size="xs" className={classes.duration}>
                  {log.duration} ms
                </Text>
              </Group>
              <Button
                size="xs"
                variant="default"
                onClick={() => row.toggleExpanded()}
                aria-label={`${row.getIsExpanded() ? 'Hide' : 'Show'} details for ${log.requestId}`}
              >
                {row.getIsExpanded() ? 'Hide details' : 'Show details'}
              </Button>
              {row.getIsExpanded() && <ExpandedLog log={log} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export interface LogExplorerProps {
  /** Log entries, newest first; 50,000 generated entries by default */
  logs?: LogEntry[];
}

export function LogExplorer({ logs = INITIAL_LOGS }: LogExplorerProps) {
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebouncedValue(search, 240);
  const [levels, setLevels] = useState<string[]>([]);
  const [services, setServices] = useState<string[]>([]);
  const mobile = useMediaQuery('(max-width: 48em)');
  const columnFilters = useMemo(
    () => [
      ...(levels.length ? [{ id: 'level', value: levels }] : []),
      ...(services.length ? [{ id: 'service', value: services }] : []),
    ],
    [levels, services]
  );

  const store = useDataGrid<LogEntry>({
    data: logs,
    columns,
    getRowId: (log) => log.id,
    columnFilters,
    withGlobalFilter: true,
    globalFilter: debouncedSearch,
    globalFilterFn: typoTolerantFilter,
    withColumnVisibility: true,
    withColumnReorder: true,
    withColumnResizing: true,
    withRowExpansion: true,
    tableOptions: { initialState: { sorting: [{ id: 'timestamp', desc: true }] } },
  });

  useDataGridState({ store, stateStorageKey: LAYOUT_KEY, persistedState: PERSISTED_LAYOUT });

  const matching = store.table.getFilteredRowModel().rows.length;

  function resetLayout() {
    localStorage.removeItem(LAYOUT_KEY);
    store.table.resetColumnVisibility();
    store.table.resetColumnOrder();
    store.table.resetColumnSizing();
  }

  return (
    <Stack gap="sm" className={classes.root}>
      <div className={classes.filters}>
        <TextInput
          label="Search logs"
          placeholder="Message or request ID"
          value={search}
          onChange={(event) => setSearch(event.currentTarget.value)}
          className={classes.search}
        />
        <MultiSelect
          label="Levels"
          placeholder="All levels"
          data={LEVELS.map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }))}
          value={levels}
          onChange={setLevels}
          className={classes.filter}
          clearable
        />
        <MultiSelect
          label="Services"
          placeholder="All services"
          data={[...SERVICES]}
          value={services}
          onChange={setServices}
          className={classes.filter}
          clearable
        />
      </div>

      {mobile ? (
        <MobileLogs rows={store.table.getRowModel().rows} />
      ) : (
        <DataGrid
          store={store}
          virtualize="rows"
          height="calc(100dvh - 205px)"
          withColumnMenu
          withLastColumnResizing
          stickyHeader
          highlightOnHover
          expandOnRowClick
          renderExpandedRow={({ row }) => <ExpandedLog log={row.original} />}
        >
          <DataGrid.Toolbar>
            <Text size="xs">Click a row to view its full message and JSON</Text>
            <span className={classes.toolbarSpacer} />
            <DataGrid.ColumnVisibilityToggle />
            <Button size="xs" variant="default" onClick={resetLayout}>
              Reset layout
            </Button>
          </DataGrid.Toolbar>
        </DataGrid>
      )}

      <div className={classes.footer} role="status">
        <Text size="sm">
          {matching.toLocaleString()} matching of {logs.length.toLocaleString()} entries
        </Text>
      </div>
    </Stack>
  );
}
