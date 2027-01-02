import dayjs from 'dayjs';
import { DataGrid, useDataGrid, useDataGridColumnFilter } from '@mantine/data-grid';
import { DatePicker } from '@mantine/dates';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';

const code = `
import dayjs from 'dayjs';
import { DataGrid, useDataGrid, useDataGridColumnFilter } from '@mantine/data-grid';
import { DatePicker } from '@mantine/dates';
import { employees } from './data';

function StartedAfterFilter() {
  const filter = useDataGridColumnFilter<string>('startDate');

  return (
    <DataGrid.FilterChip
      label={filter.label}
      operator="after"
      value={filter.value && dayjs(filter.value).format('MMM D, YYYY')}
      onClear={filter.clear}
    >
      <DatePicker
        size="xs"
        value={filter.value ?? null}
        onChange={(date) => filter.setValue(date ?? undefined)}
      />
    </DataGrid.FilterChip>
  );
}

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First Name' },
      { accessorKey: 'department', header: 'Department' },
      {
        accessorKey: 'startDate',
        header: 'Start date',
        filterFn: (row, columnId, value: string) => row.getValue<string>(columnId) > value,
      },
    ],
    pageSize: 10,
  });

  return (
    <DataGrid store={store}>
      <DataGrid.Toolbar>
        <StartedAfterFilter />
        <DataGrid.ClearFilters />
        <div style={{ flex: 1 }} />
        <DataGrid.RowCount />
      </DataGrid.Toolbar>
      <DataGrid.Footer />
    </DataGrid>
  );
}
`;

function StartedAfterFilter() {
  const filter = useDataGridColumnFilter<string>('startDate');

  return (
    <DataGrid.FilterChip
      label={filter.label}
      operator="after"
      value={filter.value && dayjs(filter.value).format('MMM D, YYYY')}
      onClear={filter.clear}
    >
      <DatePicker
        size="xs"
        value={filter.value ?? null}
        onChange={(date) => filter.setValue(date ?? undefined)}
      />
    </DataGrid.FilterChip>
  );
}

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First Name' },
      { accessorKey: 'department', header: 'Department' },
      {
        accessorKey: 'startDate',
        header: 'Start date',
        filterFn: (row, columnId, value: string) => row.getValue<string>(columnId) > value,
      },
    ],
    pageSize: 10,
  });

  return (
    <DataGrid store={store}>
      <DataGrid.Toolbar>
        <StartedAfterFilter />
        <DataGrid.ClearFilters />
        <div style={{ flex: 1 }} />
        <DataGrid.RowCount />
      </DataGrid.Toolbar>
      <DataGrid.Footer />
    </DataGrid>
  );
}

export const customFilterChip: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
