import { Button } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';

const code = `
import { Button } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'id', header: 'ID', enableHiding: false },
      { accessorKey: 'firstName', header: 'First Name' },
      { accessorKey: 'lastName', header: 'Last Name' },
      { accessorKey: 'department', header: 'Department' },
    ],
    withColumnVisibility: true,
  });

  return (
    <DataGrid store={store}>
      <DataGrid.Toolbar>
        <Button size="grid-toolbar" variant="default" onClick={() => store.table.toggleAllColumnsVisible(false)}>
          Hide all except ID
        </Button>
        <Button size="grid-toolbar" variant="default" onClick={() => store.table.toggleAllColumnsVisible(true)}>
          Show all columns
        </Button>
      </DataGrid.Toolbar>
    </DataGrid>
  );
}
`;

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'id', header: 'ID', enableHiding: false },
      { accessorKey: 'firstName', header: 'First Name' },
      { accessorKey: 'lastName', header: 'Last Name' },
      { accessorKey: 'department', header: 'Department' },
    ],
    withColumnVisibility: true,
  });

  return (
    <DataGrid store={store}>
      <DataGrid.Toolbar>
        <Button
          size="grid-toolbar"
          variant="default"
          onClick={() => store.table.toggleAllColumnsVisible(false)}
        >
          Hide all except ID
        </Button>
        <Button
          size="grid-toolbar"
          variant="default"
          onClick={() => store.table.toggleAllColumnsVisible(true)}
        >
          Show all columns
        </Button>
      </DataGrid.Toolbar>
    </DataGrid>
  );
}

export const columnVisibilityToggleAll: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
