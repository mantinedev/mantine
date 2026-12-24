import { DataGrid, useDataGrid, useDataGridState } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { employees, dataCode } from './_data';

const code = `
import { DataGrid, useDataGrid, useDataGridState } from '@mantine/data-grid';
import { employees } from './data';

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First name', enableSorting: true },
      { accessorKey: 'lastName', header: 'Last name', enableSorting: true },
      { accessorKey: 'department', header: 'Department' },
    ],
    withColumnVisibility: true,
    pageSize: 4,
  });

  useDataGridState({
    store,
    stateStorageKey: 'employee-directory-preferences',
    persistedState: ['sorting', 'columnVisibility'],
  });

  return (
    <DataGrid store={store}>
      <DataGrid.Toolbar />
      <DataGrid.Footer />
    </DataGrid>
  );
}
`;

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First name', enableSorting: true },
      { accessorKey: 'lastName', header: 'Last name', enableSorting: true },
      { accessorKey: 'department', header: 'Department' },
    ],
    withColumnVisibility: true,
    pageSize: 4,
  });

  useDataGridState({
    store,
    stateStorageKey: 'employee-directory-preferences',
    persistedState: ['sorting', 'columnVisibility'],
  });

  return (
    <DataGrid store={store}>
      <DataGrid.Toolbar />
      <DataGrid.Footer />
    </DataGrid>
  );
}

export const statePersistence: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
