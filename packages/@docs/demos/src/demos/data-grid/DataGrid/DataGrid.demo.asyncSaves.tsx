import { useState } from 'react';
import { SegmentedControl, Text } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';

const code = `
import { useState } from 'react';
import { SegmentedControl, Text } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';

function Demo() {
  const [data, setData] = useState(employees.slice(0, 3));
  const [error, setError] = useState('');
  const [position, setPosition] = useState<'top' | 'bottom'>('top');

  const store = useDataGrid({
    data,
    columns: [
      { accessorKey: 'firstName', header: 'First name', meta: { disableEditing: true } },
      { accessorKey: 'email', header: 'Email' },
    ],
    getRowId: (row) => row.id,
    editingMode: 'cell',
    onEditSave: async ({ newRow }) => {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      if (data.some((item) => item.id !== newRow.id && item.email === newRow.email)) {
        throw new Error('Another employee already uses this email.');
      }

      setData((prev) => prev.map((item) => (item.id === newRow.id ? newRow : item)));
    },
    onEditSaveError: (cause) => setError(cause instanceof Error ? cause.message : 'Save failed.'),
  });

  return (
    <>
      <SegmentedControl<'top' | 'bottom'>
        mb="sm"
        size="xs"
        aria-label="Loading bar position"
        data={[{ label: 'Bar at top', value: 'top' }, { label: 'Bar at bottom', value: 'bottom' }]}
        value={position}
        onChange={setPosition}
      />
      <DataGrid
        store={store}
        loading={store.editing?.status === 'saving'}
        loadingVariant="bar"
        loadingBarPosition={position}
      />
      <Text size="sm" role="status" c={store.editing?.status === 'rejected' ? 'red' : 'dimmed'}>
        {store.editing?.status === 'saving' && 'Saving email…'}
        {store.editing?.status === 'rejected' && error}
      </Text>
    </>
  );
}
`;

function Demo() {
  const [data, setData] = useState(employees.slice(0, 3));
  const [error, setError] = useState('');
  const [position, setPosition] = useState<'top' | 'bottom'>('top');

  const store = useDataGrid({
    data,
    columns: [
      { accessorKey: 'firstName', header: 'First name', meta: { disableEditing: true } },
      { accessorKey: 'email', header: 'Email' },
    ],
    getRowId: (row) => row.id,
    editingMode: 'cell',
    onEditSave: async ({ newRow }) => {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      if (data.some((item) => item.id !== newRow.id && item.email === newRow.email)) {
        throw new Error('Another employee already uses this email.');
      }

      setData((prev) => prev.map((item) => (item.id === newRow.id ? newRow : item)));
    },
    onEditSaveError: (cause) => setError(cause instanceof Error ? cause.message : 'Save failed.'),
  });

  return (
    <>
      <SegmentedControl<'top' | 'bottom'>
        mb="sm"
        size="xs"
        aria-label="Loading bar position"
        data={[
          { label: 'Bar at top', value: 'top' },
          { label: 'Bar at bottom', value: 'bottom' },
        ]}
        value={position}
        onChange={setPosition}
      />
      <DataGrid
        store={store}
        loading={store.editing?.status === 'saving'}
        loadingVariant="bar"
        loadingBarPosition={position}
      />
      <Text size="sm" role="status" c={store.editing?.status === 'rejected' ? 'red' : 'dimmed'}>
        {store.editing?.status === 'saving' && 'Saving email…'}
        {store.editing?.status === 'rejected' && error}
      </Text>
    </>
  );
}

export const asyncSaves: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
