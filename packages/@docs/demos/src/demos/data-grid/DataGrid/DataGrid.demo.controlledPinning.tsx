import { useState } from 'react';
import { ColumnPinningState, RowPinningState } from '@tanstack/react-table';
import { Button, Group, Stack } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';

const code = `
import { useState } from 'react';
import { ColumnPinningState, RowPinningState } from '@tanstack/react-table';
import { Button, Group, Stack } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';

function Demo() {
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>({ start: [], end: [] });
  const [rowPinning, setRowPinning] = useState<RowPinningState>({ top: [], bottom: [] });
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First Name', size: 150 },
      { accessorKey: 'lastName', header: 'Last Name', size: 150 },
      { accessorKey: 'email', header: 'Email', size: 250 },
      { accessorKey: 'department', header: 'Department', size: 150 },
    ],
    getRowId: (row) => row.id,
    columnPinning,
    onColumnPinningChange: setColumnPinning,
    rowPinning,
    onRowPinningChange: setRowPinning,
  });

  return (
    <Stack maw={540}>
      <Group>
        <Button
          size="xs"
          onClick={() => {
            store.table.getColumn('firstName')?.pin('start');
            store.table.getRow('3').pin('top');
          }}
        >
          Pin first name and Carol
        </Button>
        <Button
          size="xs"
          variant="default"
          onClick={() => {
            setColumnPinning({ start: [], end: [] });
            setRowPinning({ top: [], bottom: [] });
          }}
        >
          Clear all pins
        </Button>
      </Group>
      <DataGrid store={store} stickyHeader height={220} />
    </Stack>
  );
}
`;

function Demo() {
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>({ start: [], end: [] });
  const [rowPinning, setRowPinning] = useState<RowPinningState>({ top: [], bottom: [] });
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First Name', size: 150 },
      { accessorKey: 'lastName', header: 'Last Name', size: 150 },
      { accessorKey: 'email', header: 'Email', size: 250 },
      { accessorKey: 'department', header: 'Department', size: 150 },
    ],
    getRowId: (row) => row.id,
    columnPinning,
    onColumnPinningChange: setColumnPinning,
    rowPinning,
    onRowPinningChange: setRowPinning,
  });

  return (
    <Stack maw={540}>
      <Group>
        <Button
          size="xs"
          onClick={() => {
            store.table.getColumn('firstName')?.pin('start');
            store.table.getRow('3').pin('top');
          }}
        >
          Pin first name and Carol
        </Button>
        <Button
          size="xs"
          variant="default"
          onClick={() => {
            setColumnPinning({ start: [], end: [] });
            setRowPinning({ top: [], bottom: [] });
          }}
        >
          Clear all pins
        </Button>
      </Group>
      <DataGrid store={store} stickyHeader height={220} />
    </Stack>
  );
}

export const controlledPinning: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
