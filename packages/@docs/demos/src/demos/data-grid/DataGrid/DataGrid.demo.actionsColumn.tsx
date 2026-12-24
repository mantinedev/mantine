import { useState } from 'react';
import { CheckIcon, EyeIcon, TrashIcon, XIcon } from '@phosphor-icons/react';
import { ActionIcon, Group, Tooltip } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, Employee, employees } from './_data';
import { PencilIcon, pencilIconCode } from './_PencilIcon';

const code = `
import { useState } from 'react';
import { CheckIcon, EyeIcon, TrashIcon, XIcon } from '@phosphor-icons/react';
import { ActionIcon, Group, Tooltip } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';
import { PencilIcon } from './icons';

function Demo() {
  const [data, setData] = useState(employees);

  const store = useDataGrid({
    data,
    columns: [
      { accessorKey: 'firstName', header: 'First Name' },
      { accessorKey: 'lastName', header: 'Last Name' },
      { accessorKey: 'department', header: 'Department' },
      {
        accessorKey: 'salary',
        header: 'Salary',
        meta: {
          align: 'end',
          validate: (value) =>
            String(value).trim() && Number.isFinite(Number(value)) ? null : 'Enter a valid salary',
        },
      },
      {
        id: 'actions',
        header: 'Actions',
        size: 110,
        meta: { type: 'actions' },
        cell: ({ row }) => row.getIsEditing() ? (
          <Group gap={4} justify="flex-end" wrap="nowrap">
            <ActionIcon
              variant="default"
              size={store.getControlSize()}
              aria-label="Save"
              onClick={() => row.saveEditing()}
            >
              <CheckIcon size={14} />
            </ActionIcon>
            <ActionIcon
              variant="default"
              size={store.getControlSize()}
              aria-label="Cancel"
              onClick={() => row.cancelEditing()}
            >
              <XIcon size={14} />
            </ActionIcon>
          </Group>
        ) : (
          <Group gap={4} justify="flex-end" wrap="nowrap">
            <Tooltip label="View profile">
              <ActionIcon variant="default" size={store.getControlSize()} aria-label="View">
                <EyeIcon size={14} />
              </ActionIcon>
            </Tooltip>
            <Tooltip label="Edit">
              <ActionIcon
                variant="default"
                size={store.getControlSize()}
                aria-label="Edit"
                onClick={() => row.startEditing()}
              >
                <PencilIcon />
              </ActionIcon>
            </Tooltip>
            <Tooltip label="Delete">
              <ActionIcon
                variant="default"
                size={store.getControlSize()}
                aria-label="Delete"
                onClick={() => setData((prev) => prev.filter((item) => item.id !== row.id))}
              >
                <TrashIcon size={14} color="var(--mantine-color-red-text)" />
              </ActionIcon>
            </Tooltip>
          </Group>
        ),
      },
    ],
    getRowId: (row) => row.id,
    editingMode: 'row',
    onEditSave: ({ newRow }) => {
      const updated = { ...newRow, salary: Number(newRow.salary) };
      setData((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    },
    pageSize: 6,
    autoResetPageIndex: false,
  });

  return (
    <DataGrid store={store}>
      <DataGrid.Footer />
    </DataGrid>
  );
}
`;

function Demo() {
  const [data, setData] = useState<Employee[]>(employees);

  const store = useDataGrid<Employee>({
    data,
    columns: [
      { accessorKey: 'firstName', header: 'First Name' },
      { accessorKey: 'lastName', header: 'Last Name' },
      { accessorKey: 'department', header: 'Department' },
      {
        accessorKey: 'salary',
        header: 'Salary',
        meta: {
          align: 'end',
          validate: (value) =>
            String(value).trim() && Number.isFinite(Number(value)) ? null : 'Enter a valid salary',
        },
      },
      {
        id: 'actions',
        header: 'Actions',
        size: 110,
        meta: { type: 'actions' },
        cell: ({ row }) =>
          row.getIsEditing() ? (
            <Group gap={4} justify="flex-end" wrap="nowrap">
              <ActionIcon
                variant="default"
                size={store.getControlSize()}
                aria-label="Save"
                onClick={() => row.saveEditing()}
              >
                <CheckIcon size={14} />
              </ActionIcon>
              <ActionIcon
                variant="default"
                size={store.getControlSize()}
                aria-label="Cancel"
                onClick={() => row.cancelEditing()}
              >
                <XIcon size={14} />
              </ActionIcon>
            </Group>
          ) : (
            <Group gap={4} justify="flex-end" wrap="nowrap">
              <Tooltip label="View profile">
                <ActionIcon variant="default" size={store.getControlSize()} aria-label="View">
                  <EyeIcon size={14} />
                </ActionIcon>
              </Tooltip>
              <Tooltip label="Edit">
                <ActionIcon
                  variant="default"
                  size={store.getControlSize()}
                  aria-label="Edit"
                  onClick={() => row.startEditing()}
                >
                  <PencilIcon />
                </ActionIcon>
              </Tooltip>
              <Tooltip label="Delete">
                <ActionIcon
                  variant="default"
                  size={store.getControlSize()}
                  aria-label="Delete"
                  onClick={() => setData((prev) => prev.filter((item) => item.id !== row.id))}
                >
                  <TrashIcon size={14} color="var(--mantine-color-red-text)" />
                </ActionIcon>
              </Tooltip>
            </Group>
          ),
      },
    ],
    getRowId: (row) => row.id,
    editingMode: 'row',
    onEditSave: ({ newRow }) => {
      const updated = { ...newRow, salary: Number(newRow.salary) };
      setData((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    },
    pageSize: 6,
    autoResetPageIndex: false,
  });

  return (
    <DataGrid store={store}>
      <DataGrid.Footer />
    </DataGrid>
  );
}

export const actionsColumn: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: pencilIconCode, language: 'tsx', fileName: 'icons.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
