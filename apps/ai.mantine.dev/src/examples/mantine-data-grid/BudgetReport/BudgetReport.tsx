import { useMemo, useState } from 'react';
import { IconAlertTriangle, IconDownload } from '@tabler/icons-react';
import type { ExpandedState, SortingState } from '@tanstack/react-table';
import { Button, Group, SegmentedControl, Switch, Text } from '@mantine/core';
import { DataGrid, DataGridColumnDef, DataGridTable, useDataGrid } from '@mantine/data-grid';
import {
  Budget,
  BudgetRow,
  BudgetTotals,
  buildCostLineTree,
  buildCsv,
  buildDepartmentTree,
  formatCurrency,
  formatPercent,
  formatVariance,
  generateBudget,
  getTotals,
  getVariance,
  getVariancePercent,
  Period,
} from './budget-data';
import classes from './BudgetReport.module.css';

const PERIOD_OPTIONS = [
  { value: 'year', label: 'Full year' },
  { value: 'Q1', label: 'Q1' },
  { value: 'Q2', label: 'Q2' },
  { value: 'Q3', label: 'Q3' },
  { value: 'Q4', label: 'Q4' },
];

function getTableTotals(table: DataGridTable<BudgetRow>): BudgetTotals {
  return getTotals(table.getCoreRowModel().rows.map((row) => row.original));
}

function NameCell({ row }: { row: BudgetRow }) {
  const weight =
    row.kind === 'department' || row.kind === 'costLineGroup'
      ? 600
      : row.kind === 'team'
        ? 500
        : 400;
  return (
    <Text span inherit fw={weight}>
      {row.name}
      {row.context && (
        <Text span inherit c="dimmed" fw={400}>
          {' '}
          · {row.context}
        </Text>
      )}
    </Text>
  );
}

function VarianceValue({ value }: { value: number }) {
  if (value <= 0) {
    return (
      <Text span inherit c={value < 0 ? 'teal.8' : undefined}>
        {formatVariance(value)}
      </Text>
    );
  }

  return (
    <Group component="span" gap={4} justify="flex-end" wrap="nowrap" c="red.8">
      <IconAlertTriangle size={14} stroke={2} role="img" aria-label="Over budget" />
      <span>{formatVariance(value)}</span>
    </Group>
  );
}

function PercentValue({ value }: { value: number | null }) {
  return (
    <Text span inherit c={value !== null && value > 0 ? 'red.8' : undefined}>
      {formatPercent(value)}
    </Text>
  );
}

const columns: DataGridColumnDef<BudgetRow>[] = [
  {
    accessorKey: 'name',
    header: 'Name',
    size: 300,
    cell: ({ row }) => <NameCell row={row.original} />,
    footer: () => (
      <Text span inherit fw={600}>
        Total
      </Text>
    ),
  },
  {
    accessorKey: 'planned',
    header: 'Planned',
    size: 150,
    enableSorting: true,
    meta: { align: 'end' },
    cell: ({ getValue }) => formatCurrency(getValue<number>()),
    footer: ({ table }) => formatCurrency(getTableTotals(table).planned),
  },
  {
    accessorKey: 'actual',
    header: 'Actual',
    size: 150,
    enableSorting: true,
    meta: { align: 'end' },
    cell: ({ getValue }) => formatCurrency(getValue<number>()),
    footer: ({ table }) => formatCurrency(getTableTotals(table).actual),
  },
  {
    id: 'variance',
    accessorFn: (row) => getVariance(row),
    header: 'Variance',
    size: 150,
    enableSorting: true,
    meta: { align: 'end' },
    cell: ({ getValue }) => <VarianceValue value={getValue<number>()} />,
    footer: ({ table }) => <VarianceValue value={getVariance(getTableTotals(table))} />,
  },
  {
    id: 'variancePercent',
    accessorFn: (row) => getVariancePercent(row),
    header: 'Variance %',
    size: 120,
    meta: { align: 'end' },
    cell: ({ getValue }) => <PercentValue value={getValue<number | null>()} />,
    footer: ({ table }) => <PercentValue value={getVariancePercent(getTableTotals(table))} />,
  },
];

function getInitialExpanded(rows: BudgetRow[]): ExpandedState {
  return Object.fromEntries(rows.map((row) => [row.id, true]));
}

function downloadCsv(content: string, fileName: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function getCsvName(row: BudgetRow) {
  return row.context ? `${row.name} (${row.context})` : row.name;
}

const defaultBudget = generateBudget();

export interface BudgetReportProps {
  budget?: Budget;
}

export function BudgetReport({ budget = defaultBudget }: BudgetReportProps) {
  const [period, setPeriod] = useState<Period>('year');
  const [groupByCostLine, setGroupByCostLine] = useState(false);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [expanded, setExpanded] = useState<ExpandedState>(() =>
    getInitialExpanded(buildDepartmentTree(budget, 'year'))
  );

  const data = useMemo(
    () =>
      groupByCostLine ? buildCostLineTree(budget, period) : buildDepartmentTree(budget, period),
    [budget, period, groupByCostLine]
  );

  const store = useDataGrid({
    data,
    columns,
    getRowId: (row) => row.id,
    getSubRows: (row) => row.children,
    sorting,
    onSortingChange: setSorting,
    expanded,
    onExpandedChange: setExpanded,
    withColumnPinning: true,
    tableOptions: {
      autoResetExpanded: false,
      initialState: { columnPinning: { start: ['name'], end: [] } },
    },
  });

  const controlSize = store.getControlSize();

  const handleGroupByChange = (checked: boolean) => {
    setGroupByCostLine(checked);
    setExpanded(checked ? {} : getInitialExpanded(buildDepartmentTree(budget, period)));
  };

  const handleExport = () => {
    const rows = store.table.getRowModel().rows.map((row) => ({
      path: [
        ...row.getParentRows().map((parent) => getCsvName(parent.original)),
        getCsvName(row.original),
      ],
      planned: row.original.planned,
      actual: row.original.actual,
    }));
    const periodName = period === 'year' ? 'year' : period.toLowerCase();
    const grouping = groupByCostLine ? '-by-cost-line' : '';
    downloadCsv(
      buildCsv(rows, getTotals(data)),
      `budget-${budget.year}-${periodName}${grouping}.csv`
    );
  };

  return (
    <DataGrid
      store={store}
      height={600}
      stickyHeader
      highlightOnHover
      classNames={{ tfoot: classes.tfoot }}
    >
      <DataGrid.Toolbar>
        <SegmentedControl
          size={controlSize}
          aria-label="Period"
          value={period}
          onChange={(value) => setPeriod(value as Period)}
          data={PERIOD_OPTIONS}
        />
        <Switch
          size={controlSize}
          label="Group by cost line"
          checked={groupByCostLine}
          onChange={(event) => handleGroupByChange(event.currentTarget.checked)}
        />
        <div style={{ flex: 1 }} />
        <Button size={controlSize} variant="default" onClick={() => setExpanded(true)}>
          Expand all
        </Button>
        <Button size={controlSize} variant="default" onClick={() => setExpanded({})}>
          Collapse all
        </Button>
        <Button
          size={controlSize}
          variant="default"
          leftSection={<IconDownload size={14} />}
          onClick={handleExport}
        >
          Export CSV
        </Button>
      </DataGrid.Toolbar>
    </DataGrid>
  );
}
