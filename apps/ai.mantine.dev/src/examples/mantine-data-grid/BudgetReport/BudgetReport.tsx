import { useMemo, useState } from 'react';
import { IconAlertTriangle } from '@tabler/icons-react';
import type { ExpandedState, SortingState } from '@tanstack/react-table';
import { Button, Group, Select, Stack, Switch, Text } from '@mantine/core';
import { DataGrid, type DataGridColumnDef, useDataGrid } from '@mantine/data-grid';
import { useMediaQuery } from '@mantine/hooks';
import {
  buildBudgetCsv,
  buildBudgetTree,
  countVisibleRows,
  formatMoney,
  formatPercent,
  formatVariance,
  generateBudgetLines,
  getCompanyTotal,
  sortBudgetTree,
  type BudgetLine,
  type BudgetRow,
  type Period,
  type SortField,
} from './budget-data';
import classes from './BudgetReport.module.css';

const YEAR_LINES = generateBudgetLines();
const PERIODS: { value: Period; label: string }[] = [
  { value: 'year', label: 'Full year 2026' },
  { value: 'q1', label: 'Q1 · Jan–Mar' },
  { value: 'q2', label: 'Q2 · Apr–Jun' },
  { value: 'q3', label: 'Q3 · Jul–Sep' },
  { value: 'q4', label: 'Q4 · Oct–Dec' },
];
const GRID_CLASSES = { tfoot: classes.totalFoot };
const getDepartmentExpansion = (lines: BudgetLine[]) =>
  Object.fromEntries(buildBudgetTree(lines, 'year').map((row) => [row.id, true]));

function varianceClassName(value: number | null) {
  return value === null
    ? undefined
    : value > 0
      ? classes.overBudget
      : value < 0
        ? classes.underBudget
        : undefined;
}

function VarianceValue({ amount, align = 'end' }: { amount: number; align?: 'start' | 'end' }) {
  return (
    <Group
      gap={4}
      justify={align === 'end' ? 'flex-end' : 'flex-start'}
      wrap="nowrap"
      className={`${classes.varianceCell} ${amount > 0 ? classes.overBudget : amount < 0 ? classes.underBudget : ''}`}
    >
      {amount > 0 && <IconAlertTriangle size={14} role="img" aria-label="Over budget" />}
      <span className={classes.varianceNumber}>{formatVariance(amount)}</span>
    </Group>
  );
}

function createColumns(total: BudgetRow): DataGridColumnDef<BudgetRow>[] {
  return [
    {
      accessorKey: 'name',
      header: 'Department / cost line',
      size: 270,
      minSize: 200,
      footer: () => <span>Company total</span>,
      cell: ({ getValue }) => (
        <Text size="sm" truncate>
          {getValue<string>()}
        </Text>
      ),
    },
    {
      accessorKey: 'planned',
      header: 'Planned',
      size: 145,
      minSize: 115,
      enableSorting: true,
      meta: { align: 'end' },
      cell: ({ getValue }) => formatMoney(getValue<number>()),
      footer: () => formatMoney(total.planned),
    },
    {
      accessorKey: 'actual',
      header: 'Actual',
      size: 145,
      minSize: 115,
      enableSorting: true,
      meta: { align: 'end' },
      cell: ({ getValue }) => formatMoney(getValue<number>()),
      footer: () => formatMoney(total.actual),
    },
    {
      accessorKey: 'variance',
      header: 'Variance',
      size: 183,
      minSize: 145,
      enableSorting: true,
      meta: { align: 'end' },
      cell: ({ getValue }) => <VarianceValue amount={getValue<number>()} />,
      footer: () => <VarianceValue amount={total.variance} />,
    },
    {
      accessorKey: 'variancePercent',
      header: 'Variance %',
      size: 126,
      minSize: 112,
      meta: { align: 'end' },
      cell: ({ getValue }) => (
        <span className={varianceClassName(getValue<number | null>())}>
          {formatPercent(getValue<number | null>())}
        </span>
      ),
      footer: () => (
        <span className={varianceClassName(total.variancePercent)}>
          {formatPercent(total.variancePercent)}
        </span>
      ),
    },
  ];
}

export interface BudgetReportProps {
  lines?: BudgetLine[];
}

export function BudgetReport({ lines = YEAR_LINES }: BudgetReportProps) {
  const [period, setPeriod] = useState<Period>('year');
  const [groupByCostLine, setGroupByCostLine] = useState(false);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [expanded, setExpanded] = useState<ExpandedState>(() => getDepartmentExpansion(lines));
  const mobile = useMediaQuery('(max-width: 48em)');

  const total = useMemo(() => getCompanyTotal(lines, period), [lines, period]);
  const columns = useMemo(() => createColumns(total), [total]);
  const budgetTree = useMemo(
    () => buildBudgetTree(lines, period, groupByCostLine),
    [lines, period, groupByCostLine]
  );
  const activeSort =
    sorting[0] && ['planned', 'actual', 'variance'].includes(sorting[0].id)
      ? { field: sorting[0].id as SortField, desc: sorting[0].desc }
      : null;
  const rows = useMemo(
    () => sortBudgetTree(budgetTree, activeSort),
    [budgetTree, activeSort?.field, activeSort?.desc]
  );
  const visibleCount = countVisibleRows(rows, expanded as true | Record<string, boolean>);

  const store = useDataGrid({
    data: rows,
    columns,
    getRowId: (row) => row.id,
    getSubRows: (row) => row.children,
    expanded,
    onExpandedChange: setExpanded,
    manualSorting: true,
    sorting,
    onSortingChange: setSorting,
    enableMultiSort: false,
    withColumnPinning: true,
    tableOptions: {
      autoResetExpanded: false,
      initialState: { columnPinning: { start: ['name'], end: [] } },
    },
  });

  function switchGrouping(checked: boolean) {
    setGroupByCostLine(checked);
    setExpanded(checked ? {} : getDepartmentExpansion(lines));
  }

  function exportCsv() {
    const csv = buildBudgetCsv(rows, expanded as true | Record<string, boolean>, total);
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `budget-2026-${period}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <Stack gap="md" className={classes.root}>
      <div className={classes.toolbar}>
        <Select
          label="Period"
          placeholder="Period"
          allowDeselect={false}
          data={PERIODS}
          value={period}
          onChange={(value) => setPeriod(value as Period)}
          className={classes.period}
        />
        <Switch
          label="Group by cost line"
          checked={groupByCostLine}
          onChange={(event) => switchGrouping(event.currentTarget.checked)}
          className={classes.grouping}
        />
        <Text size="sm" className={classes.count}>
          {groupByCostLine ? `${rows.length} cost lines` : `${rows.length} departments`} ·{' '}
          {lines.length} entries
        </Text>
      </div>

      <Group gap="xs" className={classes.actions}>
        <Button variant="default" size="sm" onClick={() => setExpanded(true)}>
          Expand all
        </Button>
        <Button variant="default" size="sm" onClick={() => setExpanded({})}>
          Collapse all
        </Button>
        <Button variant="default" size="sm" className={classes.exportButton} onClick={exportCsv}>
          Export CSV
        </Button>
      </Group>

      {mobile && (
        <Select
          label="Sort rows"
          placeholder="Sort rows"
          allowDeselect={false}
          data={[
            { value: 'default', label: 'Original order' },
            { value: 'planned:desc', label: 'Planned: highest first' },
            { value: 'planned:asc', label: 'Planned: lowest first' },
            { value: 'actual:desc', label: 'Actual: highest first' },
            { value: 'actual:asc', label: 'Actual: lowest first' },
            { value: 'variance:desc', label: 'Variance: highest first' },
            { value: 'variance:asc', label: 'Variance: lowest first' },
          ]}
          value={sorting[0] ? `${sorting[0].id}:${sorting[0].desc ? 'desc' : 'asc'}` : 'default'}
          onChange={(value) => {
            const [field, direction] = (value ?? 'default').split(':');
            setSorting(field === 'default' ? [] : [{ id: field, desc: direction === 'desc' }]);
          }}
        />
      )}

      <DataGrid
        store={store}
        classNames={GRID_CLASSES}
        height={mobile || visibleCount > 14 ? 530 : undefined}
        stickyHeader
        tabularNums
        listView={mobile ? 'cards' : undefined}
        renderListItem={({ row }) => (
          <div className={classes.mobileItem} style={{ paddingInlineStart: `${row.depth * 12}px` }}>
            <Group gap={8} justify="space-between" wrap="nowrap">
              <div className={classes.mobileName}>
                <Text size="xs">
                  {row.original.kind === 'costLine' ? 'Cost line' : row.original.kind}
                </Text>
                <Text size="sm">{row.original.name}</Text>
              </div>
              {row.getCanExpand() && (
                <Button
                  size="xs"
                  variant="default"
                  aria-label={`${row.getIsExpanded() ? 'Collapse' : 'Expand'} ${row.original.name}`}
                  onClick={() => row.toggleExpanded()}
                >
                  {row.getIsExpanded() ? 'Collapse' : 'Expand'}
                </Button>
              )}
            </Group>
            <div className={classes.mobileMetrics}>
              <div>
                <Text size="xs">Planned</Text>
                <Text size="sm">{formatMoney(row.original.planned)}</Text>
              </div>
              <div>
                <Text size="xs">Actual</Text>
                <Text size="sm">{formatMoney(row.original.actual)}</Text>
              </div>
              <div className={classes.mobileVariance}>
                <Text size="xs">Variance</Text>
                <VarianceValue amount={row.original.variance} align="start" />
              </div>
            </div>
          </div>
        )}
      />
      {mobile && (
        <div className={classes.mobileTotal} role="status">
          <Text size="sm">Company total</Text>
          <Text size="sm">
            {formatMoney(total.planned)} planned · {formatMoney(total.actual)} actual ·{' '}
            {formatVariance(total.variance)}
          </Text>
        </div>
      )}
    </Stack>
  );
}
