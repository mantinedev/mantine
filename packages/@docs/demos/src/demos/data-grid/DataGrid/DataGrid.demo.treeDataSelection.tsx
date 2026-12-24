import { useState } from 'react';
import { FileSize, Switch } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { fileTree, treeDataCode as dataCode } from './_tree-data';

const code = `
import { useState } from 'react';
import { FileSize, Switch } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { fileTree } from './data';

function Demo() {
  const [selectChildren, setSelectChildren] = useState(true);
  const store = useDataGrid({
    data: fileTree,
    columns: [
      { accessorKey: 'name', header: 'Name', size: 240 },
      { accessorKey: 'type', header: 'Type' },
      {
        accessorKey: 'size',
        header: 'Size',
        cell: ({ row }) => <FileSize value={row.original.size} />,
      },
    ],
    tableOptions: { initialState: { expanded: { '1': true } } },
    getSubRows: (row) => row.children,
    withRowSelection: true,
    enableSubRowSelection: selectChildren,
    getRowId: (row) => row.id,
  });

  return (
    <>
      <Switch
        mb="md"
        label="Select children with their parent"
        checked={selectChildren}
        onChange={(event) => setSelectChildren(event.currentTarget.checked)}
      />
      <DataGrid store={store} />
    </>
  );
}
`;

function Demo() {
  const [selectChildren, setSelectChildren] = useState(true);
  const store = useDataGrid({
    data: fileTree,
    columns: [
      { accessorKey: 'name', header: 'Name', size: 240 },
      { accessorKey: 'type', header: 'Type' },
      {
        accessorKey: 'size',
        header: 'Size',
        cell: ({ row }) => <FileSize value={row.original.size} />,
      },
    ],
    tableOptions: { initialState: { expanded: { '1': true } } },
    getSubRows: (row) => row.children,
    withRowSelection: true,
    enableSubRowSelection: selectChildren,
    getRowId: (row) => row.id,
  });

  return (
    <>
      <Switch
        mb="md"
        label="Select children with their parent"
        checked={selectChildren}
        onChange={(event) => setSelectChildren(event.currentTarget.checked)}
      />
      <DataGrid store={store} />
    </>
  );
}

export const treeDataSelection: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
