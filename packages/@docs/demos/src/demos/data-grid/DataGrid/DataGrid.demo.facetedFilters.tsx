import { DataGrid, numberFilterFn, selectFilterFn, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';
import { filterEmptyStateFile, getFilterEmptyStateProps } from './_filter-empty-state';

const code = `
import { DataGrid, numberFilterFn, selectFilterFn, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';
import { getFilterEmptyStateProps } from './filter-empty-state';

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First Name' },
      { accessorKey: 'department', header: 'Department', filterFn: selectFilterFn },
      { accessorKey: 'salary', header: 'Salary', filterFn: numberFilterFn },
    ],
    withFaceting: true,
  });

  return (
    <DataGrid store={store} minHeight={96} {...getFilterEmptyStateProps(store)}>
      <DataGrid.Toolbar>
        <DataGrid.SelectFilter column="department" />
        <DataGrid.NumberFilter
          column="salary"
          defaultOperator="gte"
          formatValue={(value) => value.toLocaleString('en-US')}
          numberInputProps={{ hideControls: true, thousandSeparator: ',' }}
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
      { accessorKey: 'department', header: 'Department', filterFn: selectFilterFn },
      { accessorKey: 'salary', header: 'Salary', filterFn: numberFilterFn },
    ],
    withFaceting: true,
  });

  return (
    <DataGrid store={store} minHeight={96} {...getFilterEmptyStateProps(store)}>
      <DataGrid.Toolbar>
        <DataGrid.SelectFilter column="department" />
        <DataGrid.NumberFilter
          column="salary"
          defaultOperator="gte"
          formatValue={(value) => value.toLocaleString('en-US')}
          numberInputProps={{ hideControls: true, thousandSeparator: ',' }}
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
