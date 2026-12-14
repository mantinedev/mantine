import React, { Profiler, ProfilerOnRenderCallback, useMemo, useState } from 'react';
import { RowSelectionState } from '@tanstack/react-table';
import { Badge, Box, Button, Group, Text } from '@mantine/core';
import { DataGrid, DataGridColumnDef, useDataGrid } from './index';

export default { title: 'DataGridPerformance' };

/*
 * Stories that measure DataGrid render cost. Every story exposes `window.__dgPerf`:
 * React Profiler commits of the grid subtree and the number of data cell renders.
 * Measure against a production Storybook build, the dev build runs React in development mode.
 */

interface PerfCommit {
  phase: 'mount' | 'update' | 'nested-update';
  actualDuration: number;
  baseDuration: number;
  at: number;
}

interface PerfGlobal {
  commits: PerfCommit[];
  cellRenders: number;
  reset: () => void;
}

declare global {
  interface Window {
    __dgPerf: PerfGlobal;
  }
}

function getPerf(): PerfGlobal {
  if (typeof window === 'undefined') {
    return { commits: [], cellRenders: 0, reset: () => {} };
  }
  if (!window.__dgPerf) {
    const perf: PerfGlobal = {
      commits: [],
      cellRenders: 0,
      reset: () => {
        perf.commits = [];
        perf.cellRenders = 0;
      },
    };
    window.__dgPerf = perf;
  }
  return window.__dgPerf;
}

const onRender: ProfilerOnRenderCallback = (_id, phase, actualDuration, baseDuration) => {
  getPerf().commits.push({ phase, actualDuration, baseDuration, at: performance.now() });
};

function countCellRender() {
  getPerf().cellRenders += 1;
}

function PerfHud() {
  const [, rerender] = useState(0);
  const perf = getPerf();
  const last = perf.commits[perf.commits.length - 1];
  return (
    <Group gap="md" mb="sm" data-perf-hud>
      <Text size="sm">
        commits: <b>{perf.commits.length}</b>
      </Text>
      <Text size="sm">
        last commit: <b>{last ? `${last.actualDuration.toFixed(1)} ms` : '–'}</b>
      </Text>
      <Text size="sm">
        cell renders: <b>{perf.cellRenders}</b>
      </Text>
      <Button size="compact-xs" variant="default" onClick={() => rerender((v) => v + 1)}>
        Refresh HUD
      </Button>
      <Button
        size="compact-xs"
        variant="default"
        onClick={() => {
          perf.reset();
          rerender((v) => v + 1);
        }}
      >
        Reset
      </Button>
    </Group>
  );
}

function PerfRoot({ store, children }: { store: unknown; children: React.ReactNode }) {
  if (typeof window !== 'undefined') {
    (window as any).__dgStore = store;
  }
  return (
    <Box p="md" data-perf-root>
      <PerfHud />
      <Profiler id="data-grid" onRender={onRender}>
        {children}
      </Profiler>
    </Box>
  );
}

interface Person {
  id: string;
  name: string;
  email: string;
  department: string;
  salary: number;
  status: 'active' | 'inactive' | 'pending';
  city: string;
  score: number;
  joined: number;
  [key: `extra${number}`]: string;
}

const DEPARTMENTS = ['Engineering', 'Marketing', 'Sales', 'HR', 'Finance', 'Support'];
const CITIES = ['Berlin', 'Lisbon', 'Austin', 'Toronto', 'Osaka', 'Warsaw', 'Oslo'];
const FIRST = ['Alice', 'Bob', 'Carol', 'David', 'Eve', 'Frank', 'Grace', 'Henry', 'Ivy', 'Jack'];
const LAST = ['Johnson', 'Smith', 'Williams', 'Brown', 'Davis', 'Miller', 'Wilson', 'Moore'];

function makeRows(count: number, extraColumns = 0): Person[] {
  const rows: Person[] = [];
  for (let i = 0; i < count; i++) {
    const row: Person = {
      id: `r${i}`,
      name: `${FIRST[i % FIRST.length]} ${LAST[(i * 7) % LAST.length]} ${i}`,
      email: `user${i}@example.com`,
      department: DEPARTMENTS[i % DEPARTMENTS.length],
      salary: 30000 + ((i * 37) % 100) * 1000,
      status: i % 3 === 0 ? 'inactive' : i % 7 === 0 ? 'pending' : 'active',
      city: CITIES[(i * 3) % CITIES.length],
      score: (i * 13) % 100,
      joined: Date.UTC(2015 + (i % 10), i % 12, 1 + (i % 28)),
    };
    for (let c = 0; c < extraColumns; c++) {
      row[`extra${c}`] = `v${(i * (c + 1)) % 1000}`;
    }
    rows.push(row);
  }
  return rows;
}

const numberFormat = new Intl.NumberFormat('en-US');
const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });

const STATUS_COLORS = { active: 'green', inactive: 'gray', pending: 'orange' } as const;

function StatusBadge({ status }: { status: Person['status'] }) {
  return (
    <Badge size="sm" variant="default" color={STATUS_COLORS[status]}>
      {status}
    </Badge>
  );
}

function makeColumns({
  richCells = false,
  extraColumns = 0,
}: { richCells?: boolean; extraColumns?: number } = {}): DataGridColumnDef<Person>[] {
  const columns: DataGridColumnDef<Person>[] = [
    {
      accessorKey: 'name',
      header: 'Name',
      size: 200,
      enableSorting: true,
      cell: ({ getValue }) => {
        countCellRender();
        return getValue<string>();
      },
    },
    { accessorKey: 'email', header: 'Email', size: 220 },
    { accessorKey: 'department', header: 'Department', size: 140, enableSorting: true },
    {
      accessorKey: 'salary',
      header: 'Salary',
      size: 120,
      enableSorting: true,
      meta: { align: 'end' },
      cell: ({ getValue }) => `$${numberFormat.format(getValue<number>())}`,
    },
    {
      accessorKey: 'status',
      header: 'Status',
      size: 110,
      cell: richCells
        ? ({ getValue }) => <StatusBadge status={getValue<Person['status']>()} />
        : undefined,
    },
    { accessorKey: 'city', header: 'City', size: 120 },
    { accessorKey: 'score', header: 'Score', size: 90, meta: { align: 'end' } },
    {
      accessorKey: 'joined',
      header: 'Joined',
      size: 130,
      cell: ({ getValue }) => dateFormat.format(getValue<number>()),
    },
  ];
  for (let c = 0; c < extraColumns; c++) {
    columns.push({ accessorKey: `extra${c}`, header: `Extra ${c}`, size: 100 });
  }
  return columns;
}

const rows1k = makeRows(1000);
const rows5k = makeRows(5000);
const rows100k = makeRows(100000);
const rows1kWide = makeRows(1000, 92);
const columns = makeColumns();
const richColumns = makeColumns({ richCells: true });
const wideColumns = makeColumns({ extraColumns: 92 });

export function Table1kRows() {
  const store = useDataGrid({
    data: rows1k,
    columns,
    getRowId: (row) => row.id,
    withRowSelection: true,
    withGlobalFilter: true,
  });
  return (
    <PerfRoot store={store}>
      <DataGrid minHeight={96} emptyState="No matching rows." store={store} highlightOnHover>
        <DataGrid.Toolbar>
          <DataGrid.GlobalFilter />
        </DataGrid.Toolbar>
      </DataGrid>
    </PerfRoot>
  );
}

export function Table1kRowsExpansion() {
  const store = useDataGrid({
    data: rows1k,
    columns,
    getRowId: (row) => row.id,
    withRowSelection: true,
    withRowExpansion: true,
  });
  return (
    <PerfRoot store={store}>
      <DataGrid
        store={store}
        renderExpandedRow={({ row }) => <Text size="sm">{row.original.email}</Text>}
      />
    </PerfRoot>
  );
}

export function Table1kRowsCellSelection() {
  const store = useDataGrid({
    data: rows1k,
    columns,
    getRowId: (row) => row.id,
    withCellSelection: true,
  });
  return (
    <PerfRoot store={store}>
      <DataGrid store={store} />
    </PerfRoot>
  );
}

export function Table1kRowsEditing() {
  const [data, setData] = useState(rows1k);
  const store = useDataGrid({
    data,
    columns,
    getRowId: (row) => row.id,
    editingMode: 'cell',
    onEditSave: ({ newRow }) =>
      setData((prev) => prev.map((item) => (item.id === newRow.id ? newRow : item))),
  });
  return (
    <PerfRoot store={store}>
      <DataGrid store={store} />
    </PerfRoot>
  );
}

export function Table1kRowsResizing() {
  const store = useDataGrid({
    data: rows1k,
    columns,
    getRowId: (row) => row.id,
    withColumnResizing: true,
    withColumnPinning: true,
    columnPinning: { start: ['name'], end: [] },
  });
  return (
    <PerfRoot store={store}>
      <DataGrid store={store} />
    </PerfRoot>
  );
}

export function Table1kRowsGrouping() {
  const store = useDataGrid({
    data: rows1k,
    columns,
    getRowId: (row) => row.id,
    withRowSelection: true,
    withGrouping: true,
    grouping: ['department'],
    tableOptions: { initialState: { expanded: true } },
  });
  return (
    <PerfRoot store={store}>
      <DataGrid store={store} />
    </PerfRoot>
  );
}

export function Table1kWideColumns() {
  const store = useDataGrid({
    data: rows1kWide,
    columns: wideColumns,
    getRowId: (row) => row.id,
    withRowSelection: true,
  });
  return (
    <PerfRoot store={store}>
      <DataGrid store={store} height={600} />
    </PerfRoot>
  );
}

export function Paginated100kRows() {
  const store = useDataGrid({
    data: rows100k,
    columns,
    getRowId: (row) => row.id,
    withRowSelection: true,
    withGlobalFilter: true,
    pageSize: 50,
  });
  return (
    <PerfRoot store={store}>
      <DataGrid minHeight={96} emptyState="No matching rows." store={store}>
        <DataGrid.Toolbar>
          <DataGrid.GlobalFilter />
        </DataGrid.Toolbar>
        <DataGrid.Footer />
      </DataGrid>
    </PerfRoot>
  );
}

export function Virtual100kRows() {
  const store = useDataGrid({
    data: rows100k,
    columns,
    getRowId: (row) => row.id,
    withRowSelection: true,
    withGlobalFilter: true,
  });
  return (
    <PerfRoot store={store}>
      <DataGrid emptyState="No matching rows." store={store} virtualize="rows" height={600}>
        <DataGrid.Toolbar>
          <DataGrid.GlobalFilter />
        </DataGrid.Toolbar>
      </DataGrid>
    </PerfRoot>
  );
}

export function Virtual100kRowsFeatures() {
  const store = useDataGrid({
    data: rows100k,
    columns: richColumns,
    getRowId: (row) => row.id,
    withRowSelection: true,
    withRowExpansion: true,
    withColumnResizing: true,
    withColumnVisibility: true,
    withColumnReorder: true,
    withGlobalFilter: true,
  });
  return (
    <PerfRoot store={store}>
      <DataGrid
        emptyState="No matching rows."
        store={store}
        virtualize="rows"
        height={600}
        withColumnMenu
        highlightOnHover
        expandOnRowClick
        renderExpandedRow={({ row }) => <Text size="sm">{row.original.email}</Text>}
      >
        <DataGrid.Toolbar>
          <DataGrid.GlobalFilter />
          <DataGrid.ColumnVisibilityToggle />
        </DataGrid.Toolbar>
      </DataGrid>
    </PerfRoot>
  );
}

export function Virtual1kWideColumns() {
  const store = useDataGrid({
    data: rows1kWide,
    columns: wideColumns,
    getRowId: (row) => row.id,
    withRowSelection: true,
    withColumnPinning: true,
    columnPinning: { start: ['name'], end: [] },
  });
  return (
    <PerfRoot store={store}>
      <DataGrid store={store} virtualize="rows,columns" height={600} />
    </PerfRoot>
  );
}

interface TreeRow {
  id: string;
  name: string;
  size: number;
  children?: TreeRow[];
}

const treeRows: TreeRow[] = Array.from({ length: 500 }, (_, i) => ({
  id: `p${i}`,
  name: `Folder ${i}`,
  size: i * 10,
  children: Array.from({ length: 9 }, (__, j) => ({
    id: `p${i}-c${j}`,
    name: `File ${i}-${j}`,
    size: j,
  })),
}));

const treeColumns: DataGridColumnDef<TreeRow>[] = [
  {
    accessorKey: 'name',
    header: 'Name',
    size: 300,
    cell: ({ getValue }) => {
      countCellRender();
      return getValue<string>();
    },
  },
  { accessorKey: 'size', header: 'Size', size: 120, meta: { align: 'end' } },
];

export function Tree5kRows() {
  const store = useDataGrid({
    data: treeRows,
    columns: treeColumns,
    getRowId: (row) => row.id,
    getSubRows: (row) => row.children,
    withRowSelection: true,
    tableOptions: { initialState: { expanded: true } },
  });
  return (
    <PerfRoot store={store}>
      <DataGrid store={store} withTreeLines />
    </PerfRoot>
  );
}

function ParentRerenderButton({ onClick, count }: { onClick: () => void; count: number }) {
  return (
    <Button size="compact-xs" variant="default" mb="sm" data-perf-parent onClick={onClick}>
      Parent re-render ({count})
    </Button>
  );
}

export function InlinePropsAntiPattern() {
  const [count, setCount] = useState(0);
  const store = useDataGrid({
    data: rows1k.filter((row) => row.score >= 0),
    columns: makeColumns(),
    getRowId: (row) => row.id,
    withRowSelection: true,
    enableRowSelection: (row) => row.original.status !== 'pending',
  });
  return (
    <PerfRoot store={store}>
      <ParentRerenderButton count={count} onClick={() => setCount((v) => v + 1)} />
      <DataGrid
        store={store}
        labels={{ selectRow: 'Pick row' }}
        getRowHeight={() => 36}
        onRowClick={() => {}}
      />
    </PerfRoot>
  );
}

const canSelectRow = (row: { original: Person }) => row.original.status !== 'pending';
const perfLabels = { selectRow: 'Pick row' };
const getRowHeight = () => 36;
const noop = () => {};

export function StablePropsPattern() {
  const [count, setCount] = useState(0);
  const data = useMemo(() => rows1k.filter((row) => row.score >= 0), []);
  const store = useDataGrid({
    data,
    columns,
    getRowId: (row) => row.id,
    withRowSelection: true,
    enableRowSelection: canSelectRow,
  });
  return (
    <PerfRoot store={store}>
      <ParentRerenderButton count={count} onClick={() => setCount((v) => v + 1)} />
      <DataGrid store={store} labels={perfLabels} getRowHeight={getRowHeight} onRowClick={noop} />
    </PerfRoot>
  );
}

export function ControlledSelection() {
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const store = useDataGrid({
    data: rows5k,
    columns,
    getRowId: (row) => row.id,
    rowSelection,
    onRowSelectionChange: setRowSelection,
  });
  return (
    <PerfRoot store={store}>
      <Text size="sm" mb="sm">
        {Object.keys(rowSelection).length} selected
      </Text>
      <DataGrid store={store} height={600} />
    </PerfRoot>
  );
}
