import { NumberInput, Select } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';
import { filterEmptyStateFile, getFilterEmptyStateProps } from './_filter-empty-state';

const code = `
import { NumberInput, Select } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';
import { getFilterEmptyStateProps } from './filter-empty-state';

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First Name' },
      { accessorKey: 'department', header: 'Department', filterFn: 'equals' },
      { accessorKey: 'salary', header: 'Salary', filterFn: 'inNumberRange' },
    ],
    withFaceting: true,
  });

  const bounds = store.getFacetedMinMaxValues('salary');
  const range = store.getColumnFilterValue('salary') as [number, undefined] | undefined;

  return (
    <DataGrid store={store} minHeight={96} {...getFilterEmptyStateProps(store)}>
      <DataGrid.Toolbar>
        <Select
          label="Department"
          placeholder="Any department"
          clearable
          data={store.getFacetedUniqueValues('department')}
          value={(store.getColumnFilterValue('department') as string) ?? null}
          onChange={(value) => store.setColumnFilter('department', value)}
        />
        <NumberInput
          label="Minimum salary"
          placeholder={bounds?.join(' – ')}
          value={range?.[0] ?? ''}
          onChange={(value) => store.setColumnFilter('salary', typeof value === 'number' ? [value, undefined] : undefined)}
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
      { accessorKey: 'department', header: 'Department', filterFn: 'equals' },
      { accessorKey: 'salary', header: 'Salary', filterFn: 'inNumberRange' },
    ],
    withFaceting: true,
  });

  const bounds = store.getFacetedMinMaxValues('salary');
  const range = store.getColumnFilterValue('salary') as [number, undefined] | undefined;

  return (
    <DataGrid store={store} minHeight={96} {...getFilterEmptyStateProps(store)}>
      <DataGrid.Toolbar>
        <Select
          label="Department"
          placeholder="Any department"
          clearable
          data={store.getFacetedUniqueValues('department')}
          value={(store.getColumnFilterValue('department') as string) ?? null}
          onChange={(value) => store.setColumnFilter('department', value)}
        />
        <NumberInput
          label="Minimum salary"
          placeholder={bounds?.join(' – ')}
          value={range?.[0] ?? ''}
          onChange={(value) =>
            store.setColumnFilter(
              'salary',
              typeof value === 'number' ? [value, undefined] : undefined
            )
          }
        />
      </DataGrid.Toolbar>
    </DataGrid>
  );
}

export const facetedFilters: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
    filterEmptyStateFile,
  ],
};
