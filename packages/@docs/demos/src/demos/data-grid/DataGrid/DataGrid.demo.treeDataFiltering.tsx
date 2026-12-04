import { useState } from 'react';
import type { ExpandedState } from '@tanstack/react-table';
import { FileSize, Highlight } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { filterEmptyStateFile, getFilterEmptyStateProps } from './_filter-empty-state';
import { fileTree, treeDataCode as dataCode } from './_tree-data';

const code = `
import { useState } from 'react';
import type { ExpandedState } from '@tanstack/react-table';
import { FileSize, Highlight } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { fileTree } from './data';
import { getFilterEmptyStateProps } from './filter-empty-state';

function Demo() {
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<ExpandedState>({});
  const [searchExpanded, setSearchExpanded] = useState<ExpandedState>(true);

  const store = useDataGrid({
    data: fileTree,
    columns: [
      {
        accessorKey: 'name',
        header: 'Name',
        size: 240,
        cell: ({ getValue }) => <Highlight span inherit highlight={query}>{getValue<string>()}</Highlight>,
      },
      { accessorKey: 'type', header: 'Type', enableGlobalFilter: false },
      {
        accessorKey: 'size',
        header: 'Size',
        enableGlobalFilter: false,
        cell: ({ row }) => <FileSize value={row.original.size} />,
      },
    ],
    getSubRows: (row) => row.children,
    getRowId: (row) => row.id,
    globalFilter: query,
    onGlobalFilterChange: (value) => {
      setQuery(value);
      setSearchExpanded(true);
    },
    expanded: query ? searchExpanded : expanded,
    onExpandedChange: query ? setSearchExpanded : setExpanded,
    filterFromLeafRows: true,
  });

  return (
    <DataGrid
      store={store}
      minHeight={96}
      {...getFilterEmptyStateProps(store, 'No files or folders match your search.')}
    >
      <DataGrid.Toolbar />
    </DataGrid>
  );
}
`;

function Demo() {
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<ExpandedState>({});
  const [searchExpanded, setSearchExpanded] = useState<ExpandedState>(true);

  const store = useDataGrid({
    data: fileTree,
    columns: [
      {
        accessorKey: 'name',
        header: 'Name',
        size: 240,
        cell: ({ getValue }) => (
          <Highlight span inherit highlight={query}>
            {getValue<string>()}
          </Highlight>
        ),
      },
      { accessorKey: 'type', header: 'Type', enableGlobalFilter: false },
      {
        accessorKey: 'size',
        header: 'Size',
        enableGlobalFilter: false,
        cell: ({ row }) => <FileSize value={row.original.size} />,
      },
    ],
    getSubRows: (row) => row.children,
    getRowId: (row) => row.id,
    globalFilter: query,
    onGlobalFilterChange: (value) => {
      setQuery(value);
      setSearchExpanded(true);
    },
    expanded: query ? searchExpanded : expanded,
    onExpandedChange: query ? setSearchExpanded : setExpanded,
    filterFromLeafRows: true,
  });

  return (
    <DataGrid
      store={store}
      minHeight={96}
      {...getFilterEmptyStateProps(store, 'No files or folders match your search.')}
    >
      <DataGrid.Toolbar />
    </DataGrid>
  );
}

export const treeDataFiltering: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
    filterEmptyStateFile,
  ],
};
