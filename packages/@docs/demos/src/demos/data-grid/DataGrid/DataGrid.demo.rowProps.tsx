import { useState } from 'react';
import { Button, Menu } from '@mantine/core';
import { DataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';
import classes from './DataGrid.demo.rowProps.module.css';

const code = `
import { useState } from 'react';
import { Button, Menu } from '@mantine/core';
import { DataGrid } from '@mantine/data-grid';
import { employees } from './data';
import classes from './Demo.module.css';

function Demo() {
  const [openedId, setOpenedId] = useState<string | null>(null);

  return (
    <DataGrid
      data={employees.slice(0, 5)}
      getRowProps={({ original }) => ({
        className: original.status === 'inactive' ? classes.inactive : undefined,
        onContextMenu: (event) => {
          event.preventDefault();
          setOpenedId(original.id);
        },
      })}
      columns={[
        { accessorKey: 'firstName', header: 'First name' },
        { accessorKey: 'status', header: 'Status' },
        {
          id: 'actions',
          header: 'Actions',
          meta: { type: 'actions' },
          cell: ({ row: { original } }) => (
            <Menu
              opened={openedId === original.id}
              onChange={(opened) => setOpenedId(opened ? original.id : null)}
            >
              <Menu.Target>
                <Button variant="subtle" size="compact-xs">Actions</Button>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Item component="a" href={\`mailto:\${original.email}\`}>
                  Email {original.firstName}
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          ),
        },
      ]}
    />
  );
}
`;

const cssCode = `
.inactive {
  background-color: var(--mantine-color-yellow-light);
}
`;

function Demo() {
  const [openedId, setOpenedId] = useState<string | null>(null);

  return (
    <DataGrid
      data={employees.slice(0, 5)}
      getRowProps={({ original }) => ({
        className: original.status === 'inactive' ? classes.inactive : undefined,
        onContextMenu: (event) => {
          event.preventDefault();
          setOpenedId(original.id);
        },
      })}
      columns={[
        { accessorKey: 'firstName', header: 'First name' },
        { accessorKey: 'status', header: 'Status' },
        {
          id: 'actions',
          header: 'Actions',
          meta: { type: 'actions' },
          cell: ({ row: { original } }) => (
            <Menu
              opened={openedId === original.id}
              onChange={(opened) => setOpenedId(opened ? original.id : null)}
            >
              <Menu.Target>
                <Button variant="subtle" size="compact-xs">
                  Actions
                </Button>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Item component="a" href={`mailto:${original.email}`}>
                  Email {original.firstName}
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          ),
        },
      ]}
    />
  );
}

export const rowProps: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: cssCode, language: 'scss', fileName: 'Demo.module.css' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
