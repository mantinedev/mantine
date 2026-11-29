import { useState } from 'react';
import { Box, Portal, Select, Stack, Text, TextInput } from '@mantine/core';
import {
  DataGrid,
  type DataGridColumnDef,
  type DataGridEditComponentProps,
  useDataGrid,
} from './index';

export default { title: 'DataGrid' };

const people = [
  { id: 'a', name: 'Alice', team: 'Design' },
  { id: 'b', name: 'Bob', team: 'Sales' },
  { id: 'c', name: 'Carol', team: 'Support' },
];
type Person = (typeof people)[number];
const columns: DataGridColumnDef<Person>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'team', header: 'Team' },
];

function PortalGrid({ mode }: { mode: 'cell' | 'row' }) {
  const [data, setData] = useState(people);
  const store = useDataGrid({
    data,
    getRowId: (row) => row.id,
    columns: [
      columns[0],
      {
        accessorKey: 'team',
        header: 'Team',
        meta: {
          editComponent: ({ value, onChange }: DataGridEditComponentProps<Person>) => (
            <Select
              aria-label="Team"
              data={people.map((person) => person.team)}
              value={String(value)}
              onChange={onChange}
              allowDeselect={false}
              defaultDropdownOpened
            />
          ),
        },
      },
    ],
    editingMode: mode,
    onEditSave: ({ newRow }) =>
      setData((current) => current.map((row) => (row.id === newRow.id ? newRow : row))),
  });

  return (
    <section aria-label={`${mode} editing`}>
      <Text>{mode === 'cell' ? 'Cell editing' : 'Row editing'}</Text>
      <DataGrid store={store} />
      <TextInput label="Notes" mt="xs" />
      <Text>Saved team: {data[0].team}</Text>
    </section>
  );
}

export function SharedPortalEditing() {
  return (
    <Portal>
      <Stack maw={640} p="md">
        <PortalGrid mode="cell" />
        <PortalGrid mode="row" />
      </Stack>
    </Portal>
  );
}

export function HiddenDraftValidation() {
  const [data, setData] = useState(people);
  const store = useDataGrid({
    data,
    getRowId: (row) => row.id,
    columns: [
      {
        accessorKey: 'name',
        header: 'Name',
        meta: { validate: (value) => (String(value).trim() ? null : 'Name is required') },
      },
      columns[1],
    ],
    withColumnVisibility: true,
    editingMode: 'row',
    onEditSave: ({ newRow }) =>
      setData((current) => current.map((row) => (row.id === newRow.id ? newRow : row))),
  });

  return (
    <Box maw={640} p="md">
      <DataGrid store={store} withFloatingEditActions>
        <DataGrid.Toolbar>
          <DataGrid.ColumnVisibilityToggle />
        </DataGrid.Toolbar>
      </DataGrid>
      <Text>Saved name: {data[0].name}</Text>
    </Box>
  );
}

export function LockedGroupResize() {
  const store = useDataGrid({
    data: people,
    withColumnResizing: true,
    columns: [
      {
        header: 'Person',
        columns: [
          { accessorKey: 'id', header: 'ID', size: 90, enableResizing: false },
          { accessorKey: 'name', header: 'Name', size: 150 },
        ],
      },
      { accessorKey: 'team', header: 'Team' },
    ],
  });

  return (
    <Box maw={680} p="md">
      <DataGrid store={store} />
    </Box>
  );
}

const periodColumns: DataGridColumnDef<Record<string, string>>[] = Array.from(
  { length: 30 },
  (_, i) => ({ accessorKey: `period${i}`, header: `Period ${i + 1}`, size: 140 })
);
const periodRows: Record<string, string>[] = people.map((person) =>
  Object.fromEntries(
    Array.from({ length: 30 }, (_, i) => [`period${i}`, `${person.name} ${i + 1}`])
  )
);

export function VirtualKeyboardEditing() {
  const [data, setData] = useState(periodRows);
  const store = useDataGrid({
    data,
    columns: periodColumns,
    editingMode: 'cell',
    onEditSave: ({ row, newRow }) =>
      setData((current) => current.map((item, index) => (index === row.index ? newRow : item))),
  });

  return (
    <Box maw={640} p="md">
      <DataGrid store={store} height={190} virtualize="columns" />
    </Box>
  );
}

export function OffPageSelectionExport() {
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 2 });
  const start = pagination.pageIndex * pagination.pageSize;
  const store = useDataGrid({
    data: people.slice(start, start + pagination.pageSize),
    columns,
    getRowId: (row) => row.id,
    withRowSelection: true,
    manualPagination: true,
    rowCount: people.length,
    pagination,
    onPaginationChange: setPagination,
  });

  return (
    <Box maw={640} p="md">
      <DataGrid store={store}>
        <DataGrid.Toolbar>
          <DataGrid.ExportButton formats={['copy']} rows="selected">
            Copy selected
          </DataGrid.ExportButton>
        </DataGrid.Toolbar>
        <DataGrid.Footer statusFormat="long" withPageSize={false} />
      </DataGrid>
    </Box>
  );
}

export function PinnedCellKeyboard() {
  const store = useDataGrid({
    data: people,
    columns,
    getRowId: (row) => row.id,
    withCellSelection: true,
    rowPinning: { top: ['c'], bottom: ['a'] },
  });

  return (
    <Box maw={640} p="md">
      <DataGrid store={store} />
    </Box>
  );
}
