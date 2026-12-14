import { FileSize } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { fileTree, treeDataCode as dataCode } from './_tree-data';

const code = `
import { FileSize } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { fileTree } from './data';

function Demo() {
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
    getRowCanExpand: (row) => row.depth === 0 && row.subRows.length > 0,
    getRowId: (row) => row.id,
  });

  return <DataGrid store={store} />;
}
`;

function Demo() {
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
    getRowCanExpand: (row) => row.depth === 0 && row.subRows.length > 0,
    getRowId: (row) => row.id,
  });

  return <DataGrid store={store} />;
}

export const treeDataExpandControl: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
