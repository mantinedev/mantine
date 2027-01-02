import { useState } from 'react';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';

const code = `
import { useState } from 'react';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';

function Demo() {
  const [data, setData] = useState(() => employees.slice(0, 3));
  const store = useDataGrid({
    data,
    columns: [
      { accessorKey: 'id', header: 'ID', meta: { disableEditing: true } },
      { accessorKey: 'firstName', header: 'First name' },
      { accessorKey: 'lastName', header: 'Last name' },
    ],
    getRowId: (row) => row.id,
    editingMode: 'cell',
    onEditSave: ({ newRow }) => {
      setData((current) => current.map((row) => (row.id === newRow.id ? newRow : row)));
    },
  });

  return <DataGrid store={store} />;
}
`;

function Demo() {
  const [data, setData] = useState(() => employees.slice(0, 3));
  const store = useDataGrid({
    data,
    columns: [
      { accessorKey: 'id', header: 'ID', meta: { disableEditing: true } },
      { accessorKey: 'firstName', header: 'First name' },
      { accessorKey: 'lastName', header: 'Last name' },
    ],
    getRowId: (row) => row.id,
    editingMode: 'cell',
    onEditSave: ({ newRow }) => {
      setData((current) => current.map((row) => (row.id === newRow.id ? newRow : row)));
    },
  });

  return <DataGrid store={store} />;
}

export const disableEditing: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
