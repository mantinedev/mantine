import { useState } from 'react';
import { Button, Group, Modal, Text, TextInput } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';

const code = `
import { useState } from 'react';
import { Button, Group, Modal, Text, TextInput } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';

function Demo() {
  const [data, setData] = useState(() => employees.slice(0, 5));
  const [contactId, setContactId] = useState<string | null>(null);
  const [draft, setDraft] = useState<(typeof employees)[number] | null>(null);
  const contact = data.find((employee) => employee.id === contactId);
  const store = useDataGrid({
    data,
    columns: [
      { accessorKey: 'firstName', header: 'First name' },
      { accessorKey: 'lastName', header: 'Last name' },
      { accessorKey: 'department', header: 'Department' },
    ],
    getRowId: (row) => row.id,
  });

  return (
    <>
      <DataGrid
        store={store}
        highlightOnHover
        styles={{ tbody: { cursor: 'pointer' } }}
        onRowClick={(row) => setContactId(row.original.id)}
        onRowDoubleClick={(row) => setDraft(row.original)}
      />
      {contact && (
        <Group mt="sm">
          <Text size="sm">{contact.firstName} {contact.lastName}: {contact.email}</Text>
          <Button variant="default" size="xs" onClick={() => setDraft(contact)}>Edit email</Button>
        </Group>
      )}
      <Modal opened={draft !== null} onClose={() => setDraft(null)} title="Edit employee email">
        {draft && (
          <form onSubmit={(event) => {
            event.preventDefault();
            setData((current) => current.map((employee) => employee.id === draft.id ? draft : employee));
            setDraft(null);
          }}>
            <TextInput label="Email" type="email" required value={draft.email}
              onChange={(event) => setDraft({ ...draft, email: event.currentTarget.value })} />
            <Button type="submit" mt="md">Save email</Button>
          </form>
        )}
      </Modal>
    </>
  );
}
`;

function Demo() {
  const [data, setData] = useState(() => employees.slice(0, 5));
  const [contactId, setContactId] = useState<string | null>(null);
  const [draft, setDraft] = useState<(typeof employees)[number] | null>(null);
  const contact = data.find((employee) => employee.id === contactId);
  const store = useDataGrid({
    data,
    columns: [
      { accessorKey: 'firstName', header: 'First name' },
      { accessorKey: 'lastName', header: 'Last name' },
      { accessorKey: 'department', header: 'Department' },
    ],
    getRowId: (row) => row.id,
  });

  return (
    <>
      <DataGrid
        store={store}
        highlightOnHover
        styles={{ tbody: { cursor: 'pointer' } }}
        onRowClick={(row) => setContactId(row.original.id)}
        onRowDoubleClick={(row) => setDraft(row.original)}
      />
      {contact && (
        <Group mt="sm">
          <Text size="sm">
            {contact.firstName} {contact.lastName}: {contact.email}
          </Text>
          <Button variant="default" size="xs" onClick={() => setDraft(contact)}>
            Edit email
          </Button>
        </Group>
      )}
      <Modal opened={draft !== null} onClose={() => setDraft(null)} title="Edit employee email">
        {draft && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setData((current) =>
                current.map((employee) => (employee.id === draft.id ? draft : employee))
              );
              setDraft(null);
            }}
          >
            <TextInput
              label="Email"
              type="email"
              required
              value={draft.email}
              onChange={(event) => setDraft({ ...draft, email: event.currentTarget.value })}
            />
            <Button type="submit" mt="md">
              Save email
            </Button>
          </form>
        )}
      </Modal>
    </>
  );
}

export const rowEvents: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
