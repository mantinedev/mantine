import { Button } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';

const code = `
import { Button } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';

function Demo() {
  const store = useDataGrid({
    data: employees,
    getRowId: (row) => row.id,
    enableRowPinning: (row) => row.original.status === 'active',
    columns: [
      { accessorKey: 'firstName', header: 'First Name' },
      { accessorKey: 'status', header: 'Status' },
      {
        id: 'pin',
        header: 'Pin to top',
        cell: ({ row }) => (
          <Button
            size="compact-xs"
            variant="default"
            disabled={!row.getCanPin()}
            onClick={() => row.pin(row.getIsPinned() ? false : 'top')}
          >
            {row.getIsPinned() ? 'Unpin' : 'Pin'}
          </Button>
        ),
      },
    ],
  });

  return <DataGrid store={store} stickyHeader height={250} />;
}
`;

function Demo() {
  const store = useDataGrid({
    data: employees,
    getRowId: (row) => row.id,
    enableRowPinning: (row) => row.original.status === 'active',
    columns: [
      { accessorKey: 'firstName', header: 'First Name' },
      { accessorKey: 'status', header: 'Status' },
      {
        id: 'pin',
        header: 'Pin to top',
        cell: ({ row }) => (
          <Button
            size="compact-xs"
            variant="default"
            disabled={!row.getCanPin()}
            onClick={() => row.pin(row.getIsPinned() ? false : 'top')}
          >
            {row.getIsPinned() ? 'Unpin' : 'Pin'}
          </Button>
        ),
      },
    ],
  });

  return <DataGrid store={store} stickyHeader height={250} />;
}

export const perRowPinning: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
