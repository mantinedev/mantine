import { useState } from 'react';
import { RowSelectionState } from '@tanstack/react-table';
import { Button } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';
import { filterEmptyStateFile, getFilterEmptyStateProps } from './_filter-empty-state';

const code = `
import { useState } from 'react';
import { RowSelectionState } from '@tanstack/react-table';
import { Button } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';
import { getFilterEmptyStateProps } from './filter-empty-state';

function Demo() {
  const [data, setData] = useState(employees);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const store = useDataGrid({
    data,
    columns: [
      { accessorKey: 'firstName', header: 'First Name' },
      { accessorKey: 'lastName', header: 'Last Name' },
      { accessorKey: 'department', header: 'Department' },
      { accessorKey: 'status', header: 'Status' },
      { accessorKey: 'salary', header: 'Salary', meta: { align: 'end' } },
    ],
    getRowId: (row) => row.id,
    withRowSelection: true,
    withGlobalFilter: true,
    rowSelection,
    onRowSelectionChange: setRowSelection,
    pageSize: 8,
  });

  const selectedIds = () => new Set(Object.keys(rowSelection));

  const deactivateSelected = () => {
    const ids = selectedIds();
    setData((current) =>
      current.map((row) => (ids.has(row.id) ? { ...row, status: 'inactive' as const } : row))
    );
    setRowSelection({});
  };

  const deleteSelected = () => {
    const ids = selectedIds();
    setData((current) => current.filter((row) => !ids.has(row.id)));
    setRowSelection({});
  };

  return (
    <DataGrid
      store={store}
      minHeight={96}
      {...getFilterEmptyStateProps(store, 'No employees match your search.')}
    >
      <DataGrid.Toolbar />
      <DataGrid.SelectionBar floating {{props}} withCloseButton={false}>
        <Button size="grid-toolbar" variant="default" onClick={deactivateSelected}>
          Deactivate
        </Button>
        <Button size="grid-toolbar" variant="default" onClick={deleteSelected}>
          Delete
        </Button>
        <DataGrid.ClearSelection ms="auto" />
      </DataGrid.SelectionBar>
      <DataGrid.Footer />
    </DataGrid>
  );
}
`;

function Demo({ floatingPosition }: { floatingPosition: 'grid' | 'viewport' }) {
  const [data, setData] = useState(employees);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const store = useDataGrid({
    data,
    columns: [
      { accessorKey: 'firstName', header: 'First Name' },
      { accessorKey: 'lastName', header: 'Last Name' },
      { accessorKey: 'department', header: 'Department' },
      { accessorKey: 'status', header: 'Status' },
      { accessorKey: 'salary', header: 'Salary', meta: { align: 'end' } },
    ],
    getRowId: (row) => row.id,
    withRowSelection: true,
    withGlobalFilter: true,
    rowSelection,
    onRowSelectionChange: setRowSelection,
    pageSize: 8,
  });

  const selectedIds = () => new Set(Object.keys(rowSelection));

  const deactivateSelected = () => {
    const ids = selectedIds();
    setData((current) =>
      current.map((row) => (ids.has(row.id) ? { ...row, status: 'inactive' as const } : row))
    );
    setRowSelection({});
  };

  const deleteSelected = () => {
    const ids = selectedIds();
    setData((current) => current.filter((row) => !ids.has(row.id)));
    setRowSelection({});
  };

  return (
    <DataGrid
      store={store}
      minHeight={96}
      {...getFilterEmptyStateProps(store, 'No employees match your search.')}
    >
      <DataGrid.Toolbar />
      <DataGrid.SelectionBar floating floatingPosition={floatingPosition} withCloseButton={false}>
        <Button size="grid-toolbar" variant="default" onClick={deactivateSelected}>
          Deactivate
        </Button>
        <Button size="grid-toolbar" variant="default" onClick={deleteSelected}>
          Delete
        </Button>
        <DataGrid.ClearSelection ms="auto" />
      </DataGrid.SelectionBar>
      <DataGrid.Footer />
    </DataGrid>
  );
}

export const selectionBarFloating: MantineDemo = {
  type: 'configurator',
  controls: [
    {
      prop: 'floatingPosition',
      type: 'segmented',
      data: ['grid', 'viewport'],
      initialValue: 'grid',
      libraryValue: 'grid',
    },
  ],
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
    filterEmptyStateFile,
  ],
};
