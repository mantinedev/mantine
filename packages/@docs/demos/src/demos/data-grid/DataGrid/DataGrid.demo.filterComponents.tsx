import {
  DataGrid,
  numberFilterFn,
  selectFilterFn,
  textFilterFn,
  useDataGrid,
} from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';

const code = `
import {
  DataGrid,
  numberFilterFn,
  selectFilterFn,
  textFilterFn,
  useDataGrid,
} from '@mantine/data-grid';
import { employees } from './data';

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First Name', filterFn: textFilterFn },
      { accessorKey: 'department', header: 'Department', filterFn: selectFilterFn },
      { accessorKey: 'salary', header: 'Salary', filterFn: numberFilterFn, meta: { align: 'end' } },
      { accessorKey: 'status', header: 'Status', filterFn: 'equals' },
    ],
    withFaceting: true,
    pageSize: 10,
  });

  return (
    <DataGrid store={store}>
      <DataGrid.Toolbar>
        <DataGrid.TextFilter column="firstName" />
        <DataGrid.SelectFilter column="department" />
        <DataGrid.NumberFilter
          column="salary"
          defaultOperator="gte"
          formatValue={(value) => \`$\${value.toLocaleString('en-US')}\`}
          numberInputProps={{ prefix: '$', thousandSeparator: true }}
        />
        <DataGrid.ToggleFilter column="status" value="active" label="Active only" />
        <DataGrid.ClearFilters />
      </DataGrid.Toolbar>
      <DataGrid.Footer />
    </DataGrid>
  );
}
`;

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First Name', filterFn: textFilterFn },
      { accessorKey: 'department', header: 'Department', filterFn: selectFilterFn },
      { accessorKey: 'salary', header: 'Salary', filterFn: numberFilterFn, meta: { align: 'end' } },
      { accessorKey: 'status', header: 'Status', filterFn: 'equals' },
    ],
    withFaceting: true,
    pageSize: 10,
  });

  return (
    <DataGrid store={store}>
      <DataGrid.Toolbar>
        <DataGrid.TextFilter column="firstName" />
        <DataGrid.SelectFilter column="department" />
        <DataGrid.NumberFilter
          column="salary"
          defaultOperator="gte"
          formatValue={(value) => `$${value.toLocaleString('en-US')}`}
          numberInputProps={{ prefix: '$', thousandSeparator: true }}
        />
        <DataGrid.ToggleFilter column="status" value="active" label="Active only" />
        <DataGrid.ClearFilters />
      </DataGrid.Toolbar>
      <DataGrid.Footer />
    </DataGrid>
  );
}

export const filterComponents: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
