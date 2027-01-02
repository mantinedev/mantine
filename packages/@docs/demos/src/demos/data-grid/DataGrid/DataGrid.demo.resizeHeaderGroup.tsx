import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';

const code = `
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';

const data = employees.slice(0, 4);
const columns = [
  {
    header: 'Name',
    columns: [
      { accessorKey: 'firstName', header: 'First name', size: 100 },
      { accessorKey: 'lastName', header: 'Last name', size: 150 },
    ],
  },
  { accessorKey: 'email', header: 'Email', size: 240 },
];

function Demo() {
  const store = useDataGrid({ data, columns, withColumnResizing: true });
  return <DataGrid store={store} />;
}
`;

const data = employees.slice(0, 4);
const columns = [
  {
    header: 'Name',
    columns: [
      { accessorKey: 'firstName', header: 'First name', size: 100 },
      { accessorKey: 'lastName', header: 'Last name', size: 150 },
    ],
  },
  { accessorKey: 'email', header: 'Email', size: 240 },
];

function Demo() {
  const store = useDataGrid({ data, columns, withColumnResizing: true });
  return <DataGrid store={store} />;
}

export const resizeHeaderGroup: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
