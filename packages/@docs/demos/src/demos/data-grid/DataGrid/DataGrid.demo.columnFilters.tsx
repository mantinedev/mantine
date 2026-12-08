import { Select, TextInput } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';
import { filterEmptyStateFile, getFilterEmptyStateProps } from './_filter-empty-state';

const code = `
import { Select, TextInput } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';
import { getFilterEmptyStateProps } from './filter-empty-state';

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First Name', filterFn: 'includesString' },
      { accessorKey: 'lastName', header: 'Last Name' },
      { accessorKey: 'status', header: 'Status', filterFn: 'equals' },
    ],
  });

  return (
    <DataGrid store={store} minHeight={96} {...getFilterEmptyStateProps(store)}>
      <DataGrid.Toolbar>
        <TextInput
          size="grid-toolbar"
          aria-label="First name contains"
          placeholder="First name contains"
          value={(store.getColumnFilterValue('firstName') as string) ?? ''}
          onChange={(event) => store.setColumnFilter('firstName', event.currentTarget.value)}
        />
        <Select
          size="grid-toolbar"
          comboboxProps={{ size: store.getControlSize() }}
          aria-label="Status"
          placeholder="Any status"
          clearable
          data={['active', 'inactive']}
          value={(store.getColumnFilterValue('status') as string) ?? null}
          onChange={(value) => store.setColumnFilter('status', value)}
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
      { accessorKey: 'firstName', header: 'First Name', filterFn: 'includesString' },
      { accessorKey: 'lastName', header: 'Last Name' },
      { accessorKey: 'status', header: 'Status', filterFn: 'equals' },
    ],
  });

  return (
    <DataGrid store={store} minHeight={96} {...getFilterEmptyStateProps(store)}>
      <DataGrid.Toolbar>
        <TextInput
          size="grid-toolbar"
          aria-label="First name contains"
          placeholder="First name contains"
          value={(store.getColumnFilterValue('firstName') as string) ?? ''}
          onChange={(event) => store.setColumnFilter('firstName', event.currentTarget.value)}
        />
        <Select
          size="grid-toolbar"
          comboboxProps={{ size: store.getControlSize() }}
          aria-label="Status"
          placeholder="Any status"
          clearable
          data={['active', 'inactive']}
          value={(store.getColumnFilterValue('status') as string) ?? null}
          onChange={(value) => store.setColumnFilter('status', value)}
        />
      </DataGrid.Toolbar>
    </DataGrid>
  );
}

export const columnFilters: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
    filterEmptyStateFile,
  ],
};
