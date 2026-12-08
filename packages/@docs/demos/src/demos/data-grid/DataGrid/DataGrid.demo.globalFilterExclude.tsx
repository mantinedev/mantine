import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';
import { filterEmptyStateFile, getFilterEmptyStateProps } from './_filter-empty-state';

const code = `
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';
import { getFilterEmptyStateProps } from './filter-empty-state';

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First Name' },
      { accessorKey: 'lastName', header: 'Last Name' },
      {
        accessorKey: 'email',
        header: 'Email (excluded)',
        size: 220,
        enableGlobalFilter: false,
      },
      { accessorKey: 'department', header: 'Department' },
      {
        accessorKey: 'salary',
        header: 'Salary (excluded)',
        enableGlobalFilter: false,
      },
    ],
    withGlobalFilter: true,
  });

  return (
    <DataGrid
      store={store}
      minHeight={96}
      {...getFilterEmptyStateProps(store, 'No employees match your search.')}
    >
      <DataGrid.Toolbar>
        <DataGrid.GlobalFilter />
      </DataGrid.Toolbar>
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
      {
        accessorKey: 'email',
        header: 'Email (excluded)',
        size: 220,
        enableGlobalFilter: false,
      },
      { accessorKey: 'department', header: 'Department' },
      {
        accessorKey: 'salary',
        header: 'Salary (excluded)',
        enableGlobalFilter: false,
      },
    ],
    withGlobalFilter: true,
  });

  return (
    <DataGrid
      store={store}
      minHeight={96}
      {...getFilterEmptyStateProps(store, 'No employees match your search.')}
    >
      <DataGrid.Toolbar>
        <DataGrid.GlobalFilter />
      </DataGrid.Toolbar>
    </DataGrid>
  );
}

export const globalFilterExclude: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
    filterEmptyStateFile,
  ],
};
