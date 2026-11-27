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
    ],
    withRowNumbers: true,
    pageSize: 5,
  });

  return (
    <DataGrid store={store} minHeight={36 + Math.min(store.pagination.pageSize, employees.length) * 32}>
      <DataGrid.Footer />
    </DataGrid>
  );
}
`;

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First Name' },
      { accessorKey: 'lastName', header: 'Last Name' },
    ],
    withRowNumbers: true,
    pageSize: 5,
  });

  return (
    <DataGrid
      store={store}
      minHeight={36 + Math.min(store.pagination.pageSize, employees.length) * 32}
    >
      <DataGrid.Footer />
    </DataGrid>
  );
}

export const rowNumbers: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
