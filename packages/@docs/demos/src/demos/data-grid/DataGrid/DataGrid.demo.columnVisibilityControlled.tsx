import { useState } from 'react';
import { ColumnVisibilityState } from '@tanstack/react-table';
import { Checkbox, Group } from '@mantine/core';
import { DataGrid, getColumnLabel, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';

const code = `
import { useState } from 'react';
import { ColumnVisibilityState } from '@tanstack/react-table';
import { Checkbox, Group } from '@mantine/core';
import { DataGrid, getColumnLabel, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';

function Demo() {
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>({});

  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First Name' },
      { accessorKey: 'lastName', header: 'Last Name' },
      { accessorKey: 'email', header: 'Email', size: 220 },
      { accessorKey: 'department', header: 'Department' },
      { accessorKey: 'salary', header: 'Salary' },
      { accessorKey: 'status', header: 'Status' },
    ],
    columnVisibility,
    onColumnVisibilityChange: setColumnVisibility,
  });

  const columns = store.table
    .getAllLeafColumns()
    .filter((column) => !column.columnDef.meta?.utility && column.getCanHide());

  return (
    <>
      <Group mb="md">
        {columns.map((column) => (
          <Checkbox
            key={column.id}
            label={getColumnLabel(column)}
            checked={column.getIsVisible()}
            onChange={(event) => column.toggleVisibility(event.currentTarget.checked)}
          />
        ))}
      </Group>
      <DataGrid store={store} />
    </>
  );
}
`;

function Demo() {
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>({});

  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First Name' },
      { accessorKey: 'lastName', header: 'Last Name' },
      { accessorKey: 'email', header: 'Email', size: 220 },
      { accessorKey: 'department', header: 'Department' },
      { accessorKey: 'salary', header: 'Salary' },
      { accessorKey: 'status', header: 'Status' },
    ],
    columnVisibility,
    onColumnVisibilityChange: setColumnVisibility,
  });

  const columns = store.table
    .getAllLeafColumns()
    .filter((column) => !column.columnDef.meta?.utility && column.getCanHide());

  return (
    <>
      <Group mb="md">
        {columns.map((column) => (
          <Checkbox
            key={column.id}
            label={getColumnLabel(column)}
            checked={column.getIsVisible()}
            onChange={(event) => column.toggleVisibility(event.currentTarget.checked)}
          />
        ))}
      </Group>
      <DataGrid store={store} />
    </>
  );
}

export const columnVisibilityControlled: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
