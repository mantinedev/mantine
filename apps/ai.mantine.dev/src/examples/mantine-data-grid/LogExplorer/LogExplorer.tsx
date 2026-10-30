import dayjs from 'dayjs';
import { useState } from 'react';
import { IconSearch } from '@tabler/icons-react';
import { Badge, Button, Text, TextInput } from '@mantine/core';
import {
  DataGrid,
  useDataGrid,
  useDataGridState,
  type DataGridColumnDef,
  type DataGridPersistableState,
} from '@mantine/data-grid';
import { useDebouncedValue } from '@mantine/hooks';
import { generateLogs, type LogEntry, type LogLevel } from './generate-logs';
import { LogDetails } from './LogDetails/LogDetails';
import { LogFilters } from './LogFilters';
import { typoTolerantFilter } from './search';
import classes from './LogExplorer.module.css';

export const LAYOUT_STORAGE_KEY = 'log-explorer-layout';

const PERSISTED_LAYOUT: DataGridPersistableState[] = [
  'columnVisibility',
  'columnOrder',
  'columnSizing',
];

const LEVEL_COLORS: Record<LogLevel, string | undefined> = {
  debug: undefined,
  info: undefined,
  warn: 'orange',
  error: 'red',
};

const numberFormat = new Intl.NumberFormat('en-US');

function LevelBadge({ level }: { level: LogLevel }) {
  const color = LEVEL_COLORS[level];
  return (
    <Badge size="sm" variant={color ? 'filled' : 'default'} color={color}>
      {level}
    </Badge>
  );
}

const columns: DataGridColumnDef<LogEntry>[] = [
  {
    accessorKey: 'timestamp',
    header: 'Timestamp',
    size: 200,
    minSize: 170,
    enableSorting: true,
    sortDescFirst: true,
    enableGlobalFilter: false,
    cell: ({ getValue }) => dayjs(getValue<number>()).format('YYYY-MM-DD HH:mm:ss.SSS'),
  },
  {
    accessorKey: 'level',
    header: 'Level',
    size: 90,
    minSize: 80,
    filterFn: 'arrHas',
    enableGlobalFilter: false,
    cell: ({ getValue }) => <LevelBadge level={getValue<LogLevel>()} />,
  },
  {
    accessorKey: 'service',
    header: 'Service',
    size: 140,
    filterFn: 'arrHas',
    enableGlobalFilter: false,
  },
  {
    accessorKey: 'message',
    header: 'Message',
    size: 320,
    minSize: 160,
  },
  {
    accessorKey: 'requestId',
    header: 'Request ID',
    size: 170,
  },
  {
    accessorKey: 'durationMs',
    header: 'Duration',
    size: 110,
    enableSorting: true,
    sortDescFirst: true,
    enableGlobalFilter: false,
    meta: { align: 'end' },
    cell: ({ getValue }) => `${numberFormat.format(getValue<number>())} ms`,
  },
];

interface LogExplorerProps {
  /** Log entries, newest first; 50,000 generated entries by default */
  logs?: LogEntry[];
}

export function LogExplorer({ logs: logsProp }: LogExplorerProps) {
  const [logs] = useState(() => logsProp ?? generateLogs());
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebouncedValue(search, 200);

  const store = useDataGrid({
    data: logs,
    columns,
    getRowId: (row) => row.id,
    globalFilter: debouncedSearch,
    onGlobalFilterChange: (updater) =>
      setSearch((current) =>
        String(typeof updater === 'function' ? updater(current) : (updater ?? ''))
      ),
    globalFilterFn: typoTolerantFilter,
    withColumnVisibility: true,
    withColumnReorder: true,
    withColumnResizing: true,
    withRowExpansion: true,
    enableSortingRemoval: false,
    tableOptions: { initialState: { sorting: [{ id: 'timestamp', desc: true }] } },
  });

  useDataGridState({
    store,
    stateStorageKey: LAYOUT_STORAGE_KEY,
    persistedState: PERSISTED_LAYOUT,
  });

  const resetLayout = () => {
    store.table.resetColumnVisibility(true);
    store.table.resetColumnOrder(true);
    store.table.resetColumnSizing(true);
  };

  const total = logs.length;
  const matching = store.table.getFilteredRowModel().rows.length;

  return (
    <DataGrid
      store={store}
      virtualize="rows"
      withColumnMenu
      expandOnRowClick
      highlightOnHover
      tabularNums
      withRowBorders="subtle"
      renderExpandedRow={({ row }) => <LogDetails entry={row.original} />}
      emptyState={<Text size="sm">No entries match the search and filters</Text>}
      classNames={{
        root: classes.root,
        virtualScrollContainer: classes.scrollContainer,
        virtualCell: classes.cell,
      }}
    >
      <DataGrid.Toolbar>
        <TextInput
          size={store.getControlSize()}
          className={classes.search}
          leftSection={<IconSearch size={16} />}
          placeholder="Search messages and request IDs"
          aria-label="Search logs"
          value={search}
          onChange={(event) => setSearch(event.currentTarget.value)}
        />
        <LogFilters store={store} />
        <div className={classes.spacer} />
        <DataGrid.ColumnVisibilityToggle />
        <Button size={store.getControlSize()} variant="default" onClick={resetLayout}>
          Reset layout
        </Button>
      </DataGrid.Toolbar>
      <DataGrid.Footer>
        <Text size="sm">
          {numberFormat.format(matching)} of {numberFormat.format(total)} entries
        </Text>
      </DataGrid.Footer>
    </DataGrid>
  );
}
