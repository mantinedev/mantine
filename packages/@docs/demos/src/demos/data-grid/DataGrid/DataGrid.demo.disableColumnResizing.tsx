import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';

const code = `
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';

const data = employees.slice(0, 4);
const columns = [
  { accessorKey: 'id', header: 'ID', size: 60, enableResizing: false },
  { accessorKey: 'firstName', header: 'First name', size: 150 },
  { accessorKey: 'email', header: 'Email', size: 240 },
];

function Demo() {
  const store = useDataGrid({ data, columns, withColumnResizing: true });
  return <DataGrid store={store} withLastColumnResizing />;
}
`;

const data = employees.slice(0, 4);
const columns = [
  { accessorKey: 'id', header: 'ID', size: 60, enableResizing: false },
  { accessorKey: 'firstName', header: 'First name', size: 150 },
  { accessorKey: 'email', header: 'Email', size: 240 },
];

function Demo() {
  const store = useDataGrid({ data, columns, withColumnResizing: true });
  return <DataGrid store={store} withLastColumnResizing />;
}

export const disableColumnResizing: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
