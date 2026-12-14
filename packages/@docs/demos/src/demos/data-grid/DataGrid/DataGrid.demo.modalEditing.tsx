import { useState } from 'react';
import { Button, Group, Modal, Stack, TextInput } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';

const code = `
import { useState } from 'react';
import { Button, Group, Modal, Stack, TextInput } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';

function Demo() {
  const [data, setData] = useState(() => employees.slice(0, 3));
  const [draft, setDraft] = useState<(typeof employees)[number] | null>(null);
  const close = () => setDraft(null);

  const store = useDataGrid({
    data,
    columns: [
      { accessorKey: 'firstName', header: 'First name' },
      { accessorKey: 'lastName', header: 'Last name' },
      {
        id: 'actions',
        header: 'Actions',
        meta: { type: 'actions' },
        cell: ({ row }) => (
          <Button size="compact-xs" variant="default" onClick={() => setDraft(row.original)}>
            Edit
          </Button>
        ),
      },
    ],
    getRowId: (row) => row.id,
  });

  return (
    <>
      <DataGrid store={store} onRowDoubleClick={(row) => setDraft(row.original)} />
      <Modal opened={draft !== null} onClose={close} title="Edit employee">
        {draft && (
          <form onSubmit={(event) => {
            event.preventDefault();
            setData((current) => current.map((row) => (row.id === draft.id ? draft : row)));
            close();
          }}>
            <Stack>
              <TextInput label="First name" required value={draft.firstName}
                onChange={(event) => setDraft({ ...draft, firstName: event.currentTarget.value })} />
              <TextInput label="Last name" required value={draft.lastName}
                onChange={(event) => setDraft({ ...draft, lastName: event.currentTarget.value })} />
              <Group justify="flex-end">
                <Button variant="default" onClick={close}>Cancel</Button>
                <Button type="submit">Save</Button>
              </Group>
            </Stack>
          </form>
        )}
      </Modal>
    </>
  );
}
`;

function Demo() {
  const [data, setData] = useState(() => employees.slice(0, 3));
  const [draft, setDraft] = useState<(typeof employees)[number] | null>(null);
  const close = () => setDraft(null);

  const store = useDataGrid({
    data,
    columns: [
      { accessorKey: 'firstName', header: 'First name' },
      { accessorKey: 'lastName', header: 'Last name' },
      {
        id: 'actions',
        header: 'Actions',
        meta: { type: 'actions' },
        cell: ({ row }) => (
          <Button size="compact-xs" variant="default" onClick={() => setDraft(row.original)}>
            Edit
          </Button>
        ),
      },
    ],
    getRowId: (row) => row.id,
  });

  return (
    <>
      <DataGrid store={store} onRowDoubleClick={(row) => setDraft(row.original)} />
      <Modal opened={draft !== null} onClose={close} title="Edit employee">
        {draft && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setData((current) => current.map((row) => (row.id === draft.id ? draft : row)));
              close();
            }}
          >
            <Stack>
              <TextInput
                label="First name"
                required
                value={draft.firstName}
                onChange={(event) => setDraft({ ...draft, firstName: event.currentTarget.value })}
              />
              <TextInput
                label="Last name"
                required
                value={draft.lastName}
                onChange={(event) => setDraft({ ...draft, lastName: event.currentTarget.value })}
              />
              <Group justify="flex-end">
                <Button variant="default" onClick={close}>
                  Cancel
                </Button>
                <Button type="submit">Save</Button>
              </Group>
            </Stack>
          </form>
        )}
      </Modal>
    </>
  );
}

export const modalEditing: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
