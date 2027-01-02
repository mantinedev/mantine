import { constructAggregationFn } from '@tanstack/react-table';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';

const code = `
import { constructAggregationFn } from '@tanstack/react-table';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';

const payroll = constructAggregationFn({
  aggregate: ({ rows, getValue }) => ({
    total: rows.reduce((sum, row) => sum + Number(getValue(row)), 0),
    count: rows.length,
  }),
});

function formatPayroll(value: unknown) {
  const { total, count } = value as { total: number; count: number };
  return \`$\${total.toLocaleString('en-US')} (\${count} employees)\`;
}

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'department', header: 'Department' },
      { accessorKey: 'firstName', header: 'First name' },
      {
        accessorKey: 'salary',
        header: 'Salary',
        cell: ({ getValue }) => \`$\${Number(getValue()).toLocaleString('en-US')}\`,
        aggregationFn: payroll,
        aggregatedCell: ({ getValue }) => formatPayroll(getValue()),
        meta: { formatAggregatedValue: formatPayroll },
      },
    ],
    withGrouping: true,
    grouping: ['department'],
  });

  return <DataGrid store={store} />;
}
`;

const payroll = constructAggregationFn({
  aggregate: ({ rows, getValue }) => ({
    total: rows.reduce((sum, row) => sum + Number(getValue(row)), 0),
    count: rows.length,
  }),
});

function formatPayroll(value: unknown) {
  const { total, count } = value as { total: number; count: number };
  return `$${total.toLocaleString('en-US')} (${count} employees)`;
}

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'department', header: 'Department' },
      { accessorKey: 'firstName', header: 'First name' },
      {
        accessorKey: 'salary',
        header: 'Salary',
        cell: ({ getValue }) => `$${Number(getValue()).toLocaleString('en-US')}`,
        aggregationFn: payroll,
        aggregatedCell: ({ getValue }) => formatPayroll(getValue()),
        meta: { formatAggregatedValue: formatPayroll },
      },
    ],
    withGrouping: true,
    grouping: ['department'],
  });

  return <DataGrid store={store} />;
}

export const customAggregation: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
