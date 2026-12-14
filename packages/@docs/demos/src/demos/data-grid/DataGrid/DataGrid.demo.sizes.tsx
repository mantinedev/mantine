import type { MantineSize } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { employees, dataCode } from './_data';
import { filterEmptyStateFile, getFilterEmptyStateProps } from './_filter-empty-state';

const code = ({ size = 'sm' }: Record<string, string>) => `
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';
import { getFilterEmptyStateProps } from './filter-empty-state';

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First name', enableSorting: true },
      { accessorKey: 'lastName', header: 'Last name', enableSorting: true },
      { accessorKey: 'department', header: 'Department' },
    ],
    size: '${size}',
    withRowSelection: true,
    withGlobalFilter: true,
    pageSize: 4,
  });

  return (
    <DataGrid
      store={store}
      minHeight={96}
      {...getFilterEmptyStateProps(store, 'No employees match your search.')}
    >
      <DataGrid.Toolbar />
      <DataGrid.Footer />
    </DataGrid>
  );
}
`;

function Demo({ size }: { size: MantineSize }) {
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First name', enableSorting: true },
      { accessorKey: 'lastName', header: 'Last name', enableSorting: true },
      { accessorKey: 'department', header: 'Department' },
    ],
    size,
    withRowSelection: true,
    withGlobalFilter: true,
    pageSize: 4,
  });

  return (
    <DataGrid
      store={store}
      minHeight={96}
      {...getFilterEmptyStateProps(store, 'No employees match your search.')}
    >
      <DataGrid.Toolbar />
      <DataGrid.Footer />
    </DataGrid>
  );
}

export const sizes: MantineDemo = {
  type: 'configurator',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
    filterEmptyStateFile,
  ],
  controls: [{ prop: 'size', type: 'size', initialValue: 'sm', libraryValue: 'sm' }],
};
