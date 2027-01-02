import { DataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { employees, dataCode } from './_data';
import classes from './DataGrid.demo.stylesApi.module.css';

const code = `
import { DataGrid } from '@mantine/data-grid';
import classes from './Demo.module.css';
import { employees } from './data';

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

function Demo() {
  return (
    <DataGrid
      data={employees.slice(0, 5)}
      columns={[
        { accessorKey: 'firstName', header: 'First name' },
        { accessorKey: 'lastName', header: 'Last name' },
        {
          accessorKey: 'salary',
          header: 'Annual salary',
          cell: ({ row }) => currency.format(row.original.salary),
          aggregationFn: 'sum',
          meta: {
            align: 'end',
            aggregationLabel: 'Total payroll',
            formatAggregatedValue: (value) => currency.format(Number(value)),
          },
        },
      ]}
      classNames={{ aggregationCell: classes.total, aggregationValue: classes.amount }}
    />
  );
}
`;

const cssCode = `
.total {
  border-top: 2px solid var(--mantine-color-border);
  background: var(--mantine-color-surface-muted);
}

.amount {
  font-variant-numeric: tabular-nums;
  font-weight: 700;
}
`;

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

function Demo() {
  return (
    <DataGrid
      data={employees.slice(0, 5)}
      columns={[
        { accessorKey: 'firstName', header: 'First name' },
        { accessorKey: 'lastName', header: 'Last name' },
        {
          accessorKey: 'salary',
          header: 'Annual salary',
          cell: ({ row }) => currency.format(row.original.salary),
          aggregationFn: 'sum',
          meta: {
            align: 'end',
            aggregationLabel: 'Total payroll',
            formatAggregatedValue: (value) => currency.format(Number(value)),
          },
        },
      ]}
      classNames={{ aggregationCell: classes.total, aggregationValue: classes.amount }}
    />
  );
}

export const stylesApi: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
    { code: cssCode, language: 'scss', fileName: 'Demo.module.css' },
  ],
};
