import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';

const code = `
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First Name' },
      { accessorKey: 'lastName', header: 'Last Name' },
      { accessorKey: 'department', header: 'Department' },
    ],
    getRowId: (row) => row.id,
    withRowSelection: true,
  });

  return (
    <DataGrid
      store={store}
      selectOnRowClick
      highlightOnHover
      styles={{ tbody: { cursor: 'pointer' } }}
    />
  );
}
`;

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First Name' },
      { accessorKey: 'lastName', header: 'Last Name' },
      { accessorKey: 'department', header: 'Department' },
    ],
    getRowId: (row) => row.id,
    withRowSelection: true,
  });

  return (
    <DataGrid
      store={store}
      selectOnRowClick
      highlightOnHover
      styles={{ tbody: { cursor: 'pointer' } }}
    />
  );
}

export const rowSelectionOnClick: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
