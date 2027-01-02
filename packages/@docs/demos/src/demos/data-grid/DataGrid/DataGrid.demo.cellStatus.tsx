import { useState } from 'react';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';

const code = `
import { useState } from 'react';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';

function Demo() {
  const [data, setData] = useState(() => [
    employees[0],
    { ...employees[1], email: '' },
    employees[2],
  ]);

  const store = useDataGrid({
    data,
    columns: [
      { accessorKey: 'firstName', header: 'First name', meta: { disableEditing: true } },
      { accessorKey: 'email', header: 'Email' },
    ],
    getRowId: (row) => row.id,
    editingMode: 'cell',
    getCellStatus: ({ row, columnId }) => {
      if (columnId !== 'email') {
        return undefined;
      }
      if (!row.original.email.trim()) {
        return 'invalid';
      }
      const original = employees.find((employee) => employee.id === row.id);
      return row.original.email !== original?.email ? 'dirty' : undefined;
    },
    onEditSave: ({ newRow }) => {
      setData((prev) => prev.map((item) => (item.id === newRow.id ? newRow : item)));
    },
  });

  return <DataGrid store={store} />;
}
`;

function Demo() {
  const [data, setData] = useState(() => [
    employees[0],
    { ...employees[1], email: '' },
    employees[2],
  ]);

  const store = useDataGrid({
    data,
    columns: [
      { accessorKey: 'firstName', header: 'First name', meta: { disableEditing: true } },
      { accessorKey: 'email', header: 'Email' },
    ],
    getRowId: (row) => row.id,
    editingMode: 'cell',
    getCellStatus: ({ row, columnId }) => {
      if (columnId !== 'email') {
        return undefined;
      }
      if (!row.original.email.trim()) {
        return 'invalid';
      }
      const original = employees.find((employee) => employee.id === row.id);
      return row.original.email !== original?.email ? 'dirty' : undefined;
    },
    onEditSave: ({ newRow }) => {
      setData((prev) => prev.map((item) => (item.id === newRow.id ? newRow : item)));
    },
  });

  return <DataGrid store={store} />;
}

export const cellStatus: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
