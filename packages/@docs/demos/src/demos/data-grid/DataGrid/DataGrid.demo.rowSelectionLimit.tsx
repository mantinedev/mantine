import { useState } from 'react';
import { functionalUpdate, RowSelectionState } from '@tanstack/react-table';
import { Text } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';

const code = `
import { useState } from 'react';
import { functionalUpdate, RowSelectionState } from '@tanstack/react-table';
import { Text } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';

const limit = 5;

function Demo() {
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const count = Object.keys(rowSelection).length;
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First Name' },
      { accessorKey: 'lastName', header: 'Last Name' },
      { accessorKey: 'department', header: 'Department' },
    ],
    getRowId: (row) => row.id,
    withRowSelection: true,
    rowSelection,
    enableRowSelection: (row) => count < limit || row.getIsSelected(),
    onRowSelectionChange: (update) => {
      setRowSelection((current) => {
        const next = functionalUpdate(update, current);
        const kept = Object.keys(current).filter((id) => next[id]);
        const added = Object.keys(next).filter((id) => !current[id]);
        return Object.fromEntries([...kept, ...added.slice(0, limit - kept.length)].map((id) => [id, true]));
      });
    },
  });

  return (
    <>
      <DataGrid store={store} />
      <Text size="sm" mt="sm">{count} of {limit} rows selected</Text>
    </>
  );
}
`;

const limit = 5;

function Demo() {
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const count = Object.keys(rowSelection).length;
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First Name' },
      { accessorKey: 'lastName', header: 'Last Name' },
      { accessorKey: 'department', header: 'Department' },
    ],
    getRowId: (row) => row.id,
    withRowSelection: true,
    rowSelection,
    enableRowSelection: (row) => count < limit || row.getIsSelected(),
    onRowSelectionChange: (update) => {
      setRowSelection((current) => {
        const next = functionalUpdate(update, current);
        const kept = Object.keys(current).filter((id) => next[id]);
        const added = Object.keys(next).filter((id) => !current[id]);
        return Object.fromEntries(
          [...kept, ...added.slice(0, limit - kept.length)].map((id) => [id, true])
        );
      });
    },
  });

  return (
    <>
      <DataGrid store={store} />
      <Text size="sm" mt="sm">
        {count} of {limit} rows selected
      </Text>
    </>
  );
}

export const rowSelectionLimit: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
