import { useRef } from 'react';
import { Button } from '@mantine/core';
import { autosizeColumns, DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';

const code = `
import { useRef } from 'react';
import { Button } from '@mantine/core';
import { autosizeColumns, DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';

const data = employees.slice(0, 4);

function Demo() {
  const ref = useRef<HTMLDivElement>(null);
  const store = useDataGrid({
    data,
    columns: [
      { accessorKey: 'firstName', header: 'First name', size: 140 },
      { accessorKey: 'department', header: 'Department', size: 150 },
      { accessorKey: 'email', header: 'Email', size: 130 },
    ],
    withColumnResizing: true,
  });

  function fitColumns() {
    if (ref.current) {
      autosizeColumns(store.table, ref.current);
    }
  }

  return (
    <>
      <Button mb="sm" onClick={fitColumns}>Fit columns to content</Button>
      <DataGrid ref={ref} store={store} withLastColumnResizing />
    </>
  );
}
`;

const data = employees.slice(0, 4);

function Demo() {
  const ref = useRef<HTMLDivElement>(null);
  const store = useDataGrid({
    data,
    columns: [
      { accessorKey: 'firstName', header: 'First name', size: 140 },
      { accessorKey: 'department', header: 'Department', size: 150 },
      { accessorKey: 'email', header: 'Email', size: 130 },
    ],
    withColumnResizing: true,
  });

  function fitColumns() {
    if (ref.current) {
      autosizeColumns(store.table, ref.current);
    }
  }

  return (
    <>
      <Button mb="sm" onClick={fitColumns}>
        Fit columns to content
      </Button>
      <DataGrid ref={ref} store={store} withLastColumnResizing />
    </>
  );
}

export const resizeHandles: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
