import { Chip, Group, Text } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';

const code = `
import { Chip, Group, Text } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorFn: (row) => \`\${row.firstName} \${row.lastName}\`, header: 'Employee' },
      {
        accessorKey: 'department',
        header: 'Department',
        filterFn: (row, id, values: string[]) => values.includes(row.getValue(id)),
      },
      { accessorKey: 'email', header: 'Email' },
    ],
    withFaceting: true,
    tableOptions: {
      initialState: { columnFilters: [{ id: 'department', value: ['Engineering'] }] },
    },
  });

  return (
    <DataGrid store={store} minHeight={96}>
      <DataGrid.Toolbar>
        <Text inherit fw={500}>Department</Text>
        <Chip.Group
          multiple
          value={(store.getColumnFilterValue('department') as string[]) ?? []}
          onChange={(values) => store.setColumnFilter('department', values.length ? values : undefined)}
        >
          <Group gap={6} role="group" aria-label="Filter by department">
            {store.getFacetedUniqueValues('department').map(({ value, label }) => (
              <Chip key={value} value={value} size="xs" variant="filled">
                {label}
              </Chip>
            ))}
          </Group>
        </Chip.Group>
      </DataGrid.Toolbar>
      <DataGrid.Footer />
    </DataGrid>
  );
}
`;

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorFn: (row) => `${row.firstName} ${row.lastName}`, header: 'Employee' },
      {
        accessorKey: 'department',
        header: 'Department',
        filterFn: (row, id, values: string[]) => values.includes(row.getValue(id)),
      },
      { accessorKey: 'email', header: 'Email' },
    ],
    withFaceting: true,
    tableOptions: {
      initialState: { columnFilters: [{ id: 'department', value: ['Engineering'] }] },
    },
  });

  return (
    <DataGrid store={store} minHeight={96}>
      <DataGrid.Toolbar>
        <Text inherit fw={500}>
          Department
        </Text>
        <Chip.Group
          multiple
          value={(store.getColumnFilterValue('department') as string[]) ?? []}
          onChange={(values) =>
            store.setColumnFilter('department', values.length ? values : undefined)
          }
        >
          <Group gap={6} role="group" aria-label="Filter by department">
            {store.getFacetedUniqueValues('department').map(({ value, label }) => (
              <Chip key={value} value={value} size="xs" variant="filled">
                {label}
              </Chip>
            ))}
          </Group>
        </Chip.Group>
      </DataGrid.Toolbar>
      <DataGrid.Footer />
    </DataGrid>
  );
}

export const filterChips: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
