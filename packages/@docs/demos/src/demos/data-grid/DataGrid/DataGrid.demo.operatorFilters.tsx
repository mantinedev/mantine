import {
  createOperatorFilterFn,
  DataGrid,
  numberOperators,
  stringOperators,
  useDataGrid,
} from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';
import { filterEmptyStateFile, getFilterEmptyStateProps } from './_filter-empty-state';

const code = `
import {
  createOperatorFilterFn,
  DataGrid,
  numberOperators,
  stringOperators,
  useDataGrid,
} from '@mantine/data-grid';
import { employees } from './data';
import { getFilterEmptyStateProps } from './filter-empty-state';

const nameOperators = stringOperators.filter((operator) => !operator.valueless);
const salaryOperators = numberOperators.filter((operator) =>
  ['gte', 'lte'].includes(operator.value)
);

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      {
        accessorKey: 'firstName',
        header: 'First Name',
        filterFn: createOperatorFilterFn(nameOperators),
      },
      { accessorKey: 'lastName', header: 'Last Name' },
      { accessorKey: 'department', header: 'Department' },
      {
        accessorKey: 'salary',
        header: 'Salary',
        filterFn: createOperatorFilterFn(salaryOperators),
        meta: { align: 'end' },
      },
    ],
  });

  return (
    <DataGrid store={store} minHeight={96} {...getFilterEmptyStateProps(store)}>
      <DataGrid.Toolbar>
        <DataGrid.TextFilter column="firstName" operators={nameOperators} />
        <DataGrid.NumberFilter column="salary" operators={salaryOperators} />
      </DataGrid.Toolbar>
    </DataGrid>
  );
}
`;

const nameOperators = stringOperators.filter((operator) => !operator.valueless);
const salaryOperators = numberOperators.filter((operator) =>
  ['gte', 'lte'].includes(operator.value)
);

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      {
        accessorKey: 'firstName',
        header: 'First Name',
        filterFn: createOperatorFilterFn(nameOperators),
      },
      { accessorKey: 'lastName', header: 'Last Name' },
      { accessorKey: 'department', header: 'Department' },
      {
        accessorKey: 'salary',
        header: 'Salary',
        filterFn: createOperatorFilterFn(salaryOperators),
        meta: { align: 'end' },
      },
    ],
  });

  return (
    <DataGrid store={store} minHeight={96} {...getFilterEmptyStateProps(store)}>
      <DataGrid.Toolbar>
        <DataGrid.TextFilter column="firstName" operators={nameOperators} />
        <DataGrid.NumberFilter column="salary" operators={salaryOperators} />
      </DataGrid.Toolbar>
    </DataGrid>
  );
}

export const operatorFilters: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
    filterEmptyStateFile,
  ],
};
