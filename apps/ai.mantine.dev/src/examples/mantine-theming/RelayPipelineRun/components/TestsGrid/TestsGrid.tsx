import { useMemo } from 'react';
import { Select, Text } from '@mantine/core';
import { DataGrid, useDataGrid, type DataGridColumnDef } from '@mantine/data-grid';
import { useMediaQuery } from '@mantine/hooks';
import type { Run, TestCase, TestStatus } from '../../data/types';
import { formatTestDuration } from '../../lib/format';
import { TestStatusBadge } from '../StatusBadge/StatusBadge';
import classes from './TestsGrid.module.css';

interface Row extends TestCase {
  jobName: string;
}

const STATUS_OPTIONS: { value: TestStatus; label: string }[] = [
  { value: 'failed', label: 'Failed' },
  { value: 'flaky', label: 'Flaky' },
  { value: 'passed', label: 'Passed' },
  { value: 'skipped', label: 'Skipped' },
];

const columns: DataGridColumnDef<Row>[] = [
  {
    accessorKey: 'name',
    header: 'Test',
    size: 360,
    cell: ({ row }) => (
      <span className={classes.name} title={`${row.original.suite} › ${row.original.name}`}>
        <span className={classes.suite}>{row.original.suite} › </span>
        {row.original.name}
      </span>
    ),
  },
  {
    accessorKey: 'file',
    header: 'File',
    size: 260,
    cell: ({ getValue }) => <span className={classes.file}>{getValue<string>()}</span>,
  },
  { accessorKey: 'jobName', header: 'Job', size: 170 },
  {
    accessorKey: 'status',
    header: 'Status',
    size: 110,
    filterFn: 'equals',
    enableGlobalFilter: false,
    cell: ({ getValue }) => <TestStatusBadge status={getValue<TestStatus>()} />,
  },
  {
    accessorKey: 'durationMs',
    header: 'Duration',
    size: 110,
    enableSorting: true,
    sortDescFirst: true,
    enableGlobalFilter: false,
    meta: { align: 'end' },
    cell: ({ row }) =>
      row.original.status === 'skipped' ? '–' : formatTestDuration(row.original.durationMs),
  },
];

export function TestsGrid({ run, tests }: { run: Run; tests: TestCase[] }) {
  const isPhone = useMediaQuery('(max-width: 48em)');
  const rows = useMemo(() => {
    const names = Object.fromEntries(run.jobs.map((job) => [job.id, job.name]));
    // Failed first, then flaky, then the rest in file order
    const order: Record<TestStatus, number> = { failed: 0, flaky: 1, passed: 2, skipped: 3 };
    return tests
      .map((test) => ({ ...test, jobName: names[test.jobId] ?? test.jobId }))
      .sort((a, b) => order[a.status] - order[b.status]);
  }, [run.jobs, tests]);

  const store = useDataGrid({
    data: rows,
    columns,
    getRowId: (row) => row.id,
    withGlobalFilter: true,
    pageSize: 25,
  });

  const status = (store.getColumnFilterValue('status') as string | undefined) ?? null;

  return (
    <DataGrid
      store={store}
      highlightOnHover
      listView={isPhone ? 'flat' : false}
      renderListItem={({ row }) => (
        <div className={classes.item}>
          <div className={classes.itemTop}>
            <Text size="sm" className={classes.itemName}>
              {row.original.name}
            </Text>
            <span className={classes.itemDuration}>
              {row.original.status === 'skipped'
                ? '–'
                : formatTestDuration(row.original.durationMs)}
            </span>
          </div>
          <div className={classes.itemBottom}>
            <TestStatusBadge status={row.original.status} />
            <Text size="xs" className={classes.itemFile}>
              {row.original.file}
            </Text>
          </div>
        </div>
      )}
      emptyState={() => <Text size="sm">No tests match the search.</Text>}
    >
      <DataGrid.Toolbar>
        <div className={classes.search}>
          <DataGrid.GlobalFilter placeholder="Search tests and files" />
        </div>
        <Select
          className={classes.status}
          size={store.getControlSize()}
          aria-label="Status"
          placeholder="All statuses"
          clearable
          data={STATUS_OPTIONS}
          value={status}
          onChange={(value) => store.setColumnFilter('status', value)}
        />
        <DataGrid.RowCount />
      </DataGrid.Toolbar>
      <DataGrid.Footer />
    </DataGrid>
  );
}
