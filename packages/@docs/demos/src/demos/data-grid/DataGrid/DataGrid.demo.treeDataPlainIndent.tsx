import { FileIcon, FolderIcon, FolderOpenIcon } from '@phosphor-icons/react';
import { FileSize, Group, Text } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { fileTree, treeDataCode as dataCode } from './_tree-data';

const code = `
import { FileIcon, FolderIcon, FolderOpenIcon } from '@phosphor-icons/react';
import { FileSize, Group, Text } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { fileTree } from './data';

function Demo() {
  const store = useDataGrid({
    data: fileTree,
    columns: [
      {
        accessorKey: 'name',
        header: 'Name',
        size: 240,
        cell: ({ row, getValue }) => {
          const Icon = row.original.type === 'file' ? FileIcon : row.getIsExpanded() ? FolderOpenIcon : FolderIcon;
          return (
            <Group gap={6} wrap="nowrap">
              <Icon size={16} style={{ flexShrink: 0 }} />
              <Text span inherit truncate>{getValue<string>()}</Text>
            </Group>
          );
        },
      },
      { accessorKey: 'type', header: 'Type' },
      {
        accessorKey: 'size',
        header: 'Size',
        meta: { align: 'end' },
        cell: ({ row }) => <FileSize value={row.original.size} />,
      },
    ],
    getSubRows: (row) => row.children,
    getRowId: (row) => row.id,
    tableOptions: { initialState: { expanded: true } },
  });

  return <DataGrid store={store} withTreeLines={false} />;
}
`;

function Demo() {
  const store = useDataGrid({
    data: fileTree,
    columns: [
      {
        accessorKey: 'name',
        header: 'Name',
        size: 240,
        cell: ({ row, getValue }) => {
          const Icon =
            row.original.type === 'file'
              ? FileIcon
              : row.getIsExpanded()
                ? FolderOpenIcon
                : FolderIcon;
          return (
            <Group gap={6} wrap="nowrap">
              <Icon size={16} style={{ flexShrink: 0 }} />
              <Text span inherit truncate>
                {getValue<string>()}
              </Text>
            </Group>
          );
        },
      },
      { accessorKey: 'type', header: 'Type' },
      {
        accessorKey: 'size',
        header: 'Size',
        meta: { align: 'end' },
        cell: ({ row }) => <FileSize value={row.original.size} />,
      },
    ],
    getSubRows: (row) => row.children,
    getRowId: (row) => row.id,
    tableOptions: { initialState: { expanded: true } },
  });

  return <DataGrid store={store} withTreeLines={false} />;
}

export const treeDataPlainIndent: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
