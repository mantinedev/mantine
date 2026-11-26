import { MultiSelect } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';
import { filterEmptyStateFile, getFilterEmptyStateProps } from './_filter-empty-state';

const code = `
import { MultiSelect } from '@mantine/core';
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
        accessorKey: 'department',
        header: 'Department',
        filterFn: (row, id, values: string[]) => values.includes(row.getValue(id)),
      },
    ],
    withFaceting: true,
  });

  return (
    <DataGrid store={store} minHeight={96} {...getFilterEmptyStateProps(store)}>
      <DataGrid.Toolbar>
        <MultiSelect
          label="Departments"
          placeholder="Select departments"
          data={store.getFacetedUniqueValues('department')}
          value={(store.getColumnFilterValue('department') as string[]) ?? []}
          onChange={(values) => store.setColumnFilter('department', values.length ? values : undefined)}
        />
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
        accessorKey: 'department',
        header: 'Department',
        filterFn: (row, id, values: string[]) => values.includes(row.getValue(id)),
      },
    ],
    withFaceting: true,
  });

  return (
    <DataGrid store={store} minHeight={96} {...getFilterEmptyStateProps(store)}>
      <DataGrid.Toolbar>
        <MultiSelect
          label="Departments"
          placeholder="Select departments"
          data={store.getFacetedUniqueValues('department')}
          value={(store.getColumnFilterValue('department') as string[]) ?? []}
          onChange={(values) =>
            store.setColumnFilter('department', values.length ? values : undefined)
          }
        />
      </DataGrid.Toolbar>
    </DataGrid>
  );
}

export const customFilterFn: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
    filterEmptyStateFile,
  ],
};
