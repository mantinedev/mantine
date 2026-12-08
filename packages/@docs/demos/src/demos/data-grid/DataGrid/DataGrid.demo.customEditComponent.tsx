import { useState } from 'react';
import { NumberFormatter, NumberInput, Select } from '@mantine/core';
import { DataGrid, DataGridEditComponentProps, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, Employee, employees } from './_data';

const code = `
import { useState } from 'react';
import { NumberFormatter, NumberInput, Select } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';

const DEPARTMENTS = ['Engineering', 'Marketing', 'Sales', 'HR', 'Finance'];

function Demo() {
  const [data, setData] = useState(employees);

  const store = useDataGrid({
    data,
    columns: [
      { accessorKey: 'firstName', header: 'First Name' },
      { accessorKey: 'lastName', header: 'Last Name' },
      {
        accessorKey: 'department',
        header: 'Department',
        meta: {
          editComponent: ({ value, onChange, onSave, onCancel, error }) => (
            <Select
              aria-label="Department"
              data-editor
              defaultDropdownOpened
              allowDeselect={false}
              data={DEPARTMENTS}
              value={value as string}
              error={error}
              onOptionSubmit={(next) => {
                onChange(next);
                onSave();
              }}
              onKeyDown={(event) => event.key === 'Escape' && onCancel()}
              variant="unstyled"
            />
          ),
        },
      },
      {
        accessorKey: 'salary',
        header: 'Salary',
        cell: ({ row }) => <NumberFormatter value={row.original.salary} thousandSeparator />,
        meta: {
          align: 'end',
          validate: (value) => typeof value === 'number' ? null : 'Enter a salary',
          editComponent: ({ value, onChange, error }) => (
            <NumberInput
              aria-label="Salary"
              data-editor
              variant="unstyled"
              value={value as number | string}
              onChange={onChange}
              error={error}
              hideControls
              thousandSeparator
              allowDecimal={false}
              allowNegative={false}
            />
          ),
        },
      },
    ],
    getRowId: (row) => row.id,
    editingMode: 'cell',
    onEditSave: ({ newRow }) => {
      setData((prev) => prev.map((item) => (item.id === newRow.id ? newRow : item)));
    },
  });

  return <DataGrid store={store} />;
}
`;

const DEPARTMENTS = ['Engineering', 'Marketing', 'Sales', 'HR', 'Finance'];

function Demo() {
  const [data, setData] = useState<Employee[]>(employees);

  const store = useDataGrid<Employee>({
    data,
    columns: [
      { accessorKey: 'firstName', header: 'First Name' },
      { accessorKey: 'lastName', header: 'Last Name' },
      {
        accessorKey: 'department',
        header: 'Department',
        meta: {
          editComponent: ({
            value,
            onChange,
            onSave,
            onCancel,
            error,
          }: DataGridEditComponentProps<Employee>) => (
            <Select
              aria-label="Department"
              data-editor
              defaultDropdownOpened
              allowDeselect={false}
              data={DEPARTMENTS}
              value={value as string}
              error={error}
              onOptionSubmit={(next) => {
                onChange(next);
                onSave();
              }}
              onKeyDown={(event) => event.key === 'Escape' && onCancel()}
              variant="unstyled"
            />
          ),
        },
      },
      {
        accessorKey: 'salary',
        header: 'Salary',
        cell: ({ row }) => <NumberFormatter value={row.original.salary} thousandSeparator />,
        meta: {
          align: 'end',
          validate: (value) => (typeof value === 'number' ? null : 'Enter a salary'),
          editComponent: ({ value, onChange, error }: DataGridEditComponentProps<Employee>) => (
            <NumberInput
              aria-label="Salary"
              data-editor
              variant="unstyled"
              value={value as number | string}
              onChange={onChange}
              error={error}
              hideControls
              thousandSeparator
              allowDecimal={false}
              allowNegative={false}
            />
          ),
        },
      },
    ],
    getRowId: (row) => row.id,
    editingMode: 'cell',
    onEditSave: ({ newRow }) => {
      setData((prev) => prev.map((item) => (item.id === newRow.id ? newRow : item)));
    },
  });

  return <DataGrid store={store} />;
}

export const customEditComponent: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
