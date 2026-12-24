import { Text } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';

const code = `
import { Text } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First name' },
      { accessorKey: 'lastName', header: 'Last name' },
      { accessorKey: 'status', header: 'Status' },
    ],
    withRowExpansion: true,
    getRowCanExpand: (row) => row.original.status === 'active',
  });

  return (
    <DataGrid
      store={store}
      renderExpandedRow={({ row }) => <Text size="sm">Email: {row.original.email}</Text>}
    />
  );
}
`;

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First name' },
      { accessorKey: 'lastName', header: 'Last name' },
      { accessorKey: 'status', header: 'Status' },
    ],
    withRowExpansion: true,
    getRowCanExpand: (row) => row.original.status === 'active',
  });

  return (
    <DataGrid
      store={store}
      renderExpandedRow={({ row }) => <Text size="sm">Email: {row.original.email}</Text>}
    />
  );
}

export const rowExpansionConditional: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
