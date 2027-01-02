import { Text, Title } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';
import { filterEmptyStateFile, getFilterEmptyStateProps } from './_filter-empty-state';

const code = `
import { Text, Title } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';
import { getFilterEmptyStateProps } from './filter-empty-state';

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First name' },
      { accessorKey: 'lastName', header: 'Last name' },
      { accessorKey: 'department', header: 'Department' },
    ],
    getRowId: (row) => row.id,
    withRowSelection: true,
    withGlobalFilter: true,
    pageSize: 5,
  });
  const { total, filtered, selected } = store.getRowCounts();

  return (
    <>
      <Title order={3} mb="sm">
        Employees ({selected > 0 ? \`\${selected}/\${total}\` : total})
      </Title>
      <DataGrid
        store={store}
        minHeight={96}
        {...getFilterEmptyStateProps(store, 'No employees match your search.')}
      >
        <DataGrid.Toolbar>
          <DataGrid.GlobalFilter />
          {filtered !== total && <Text size="sm">Matching rows: {filtered}</Text>}
        </DataGrid.Toolbar>
        <DataGrid.Footer />
      </DataGrid>
    </>
  );
}
`;

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First name' },
      { accessorKey: 'lastName', header: 'Last name' },
      { accessorKey: 'department', header: 'Department' },
    ],
    getRowId: (row) => row.id,
    withRowSelection: true,
    withGlobalFilter: true,
    pageSize: 5,
  });
  const { total, filtered, selected } = store.getRowCounts();

  return (
    <>
      <Title order={3} mb="sm">
        Employees ({selected > 0 ? `${selected}/${total}` : total})
      </Title>
      <DataGrid
        store={store}
        minHeight={96}
        {...getFilterEmptyStateProps(store, 'No employees match your search.')}
      >
        <DataGrid.Toolbar>
          <DataGrid.GlobalFilter />
          {filtered !== total && <Text size="sm">Matching rows: {filtered}</Text>}
        </DataGrid.Toolbar>
        <DataGrid.Footer />
      </DataGrid>
    </>
  );
}

export const rowCounts: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
    filterEmptyStateFile,
  ],
};
