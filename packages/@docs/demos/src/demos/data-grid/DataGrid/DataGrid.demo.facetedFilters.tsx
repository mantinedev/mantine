import { Button, Group, NumberInput, Select, Text } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';

const code = `
import { Button, Group, NumberInput, Select, Text } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First Name' },
      { accessorKey: 'lastName', header: 'Last Name' },
      { accessorKey: 'department', header: 'Department', filterFn: 'equals' },
      { accessorKey: 'status', header: 'Status', filterFn: 'equals' },
      {
        accessorKey: 'salary',
        header: 'Salary',
        filterFn: 'inNumberRange',
        meta: { align: 'end' },
      },
    ],
    withFaceting: true,
  });

  const bounds = store.getFacetedMinMaxValues('salary');
  const range = (store.getColumnFilterValue('salary') as [number?, number?]) ?? [];

  return (
    <DataGrid
      store={store}
      styles={store.table.getRowModel().rows.length === 0 ? { thead: { display: 'none' } } : undefined}
      emptyState={
        <Text ta="center" py="xl" c="dimmed" role="status">
          No employees match these filters.
        </Text>
      }
    >
      <DataGrid.Toolbar>
        <Select
          size={store.getControlSize()}
          placeholder="Department"
          clearable
          data={store.getFacetedUniqueValues('department')}
          value={(store.getColumnFilterValue('department') as string) ?? null}
          onChange={(value) => store.setColumnFilter('department', value)}
        />
        <Select
          size={store.getControlSize()}
          placeholder="Status"
          clearable
          data={store.getFacetedUniqueValues('status')}
          value={(store.getColumnFilterValue('status') as string) ?? null}
          onChange={(value) => store.setColumnFilter('status', value)}
        />
        <Group gap="xs">
          <Text size="xs" c="dimmed">
            Salary
          </Text>
          {['Min', 'Max'].map((label, index) => (
            <NumberInput
              key={label}
              aria-label={\`\${label} salary\`}
              placeholder={bounds ? \`\${label} $\${bounds[index].toLocaleString()}\` : label}
              size={store.getControlSize()}
              w={112}
              hideControls
              allowNegative={false}
              allowDecimal={false}
              prefix="$"
              thousandSeparator=","
              value={range[index] ?? ''}
              onChange={(value) => {
                const next = [...range];
                next[index] = typeof value === 'number' ? value : undefined;
                store.setColumnFilter('salary', next);
              }}
            />
          ))}
        </Group>
        <Button
          size={store.getControlSize()}
          variant="default"
          disabled={store.getColumnFilters().length === 0}
          onClick={() => store.resetColumnFilters()}
        >
          Reset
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
      { accessorKey: 'firstName', header: 'First Name' },
      { accessorKey: 'lastName', header: 'Last Name' },
      { accessorKey: 'department', header: 'Department', filterFn: 'equals' },
      { accessorKey: 'status', header: 'Status', filterFn: 'equals' },
      {
        accessorKey: 'salary',
        header: 'Salary',
        filterFn: 'inNumberRange',
        meta: { align: 'end' },
      },
    ],
    withFaceting: true,
  });

  const bounds = store.getFacetedMinMaxValues('salary');
  const range = (store.getColumnFilterValue('salary') as [number?, number?]) ?? [];

  return (
    <DataGrid
      store={store}
      styles={
        store.table.getRowModel().rows.length === 0 ? { thead: { display: 'none' } } : undefined
      }
      emptyState={
        <Text ta="center" py="xl" c="dimmed" role="status">
          No employees match these filters.
        </Text>
      }
    >
      <DataGrid.Toolbar>
        <Select
          size={store.getControlSize()}
          placeholder="Department"
          clearable
          data={store.getFacetedUniqueValues('department')}
          value={(store.getColumnFilterValue('department') as string) ?? null}
          onChange={(value) => store.setColumnFilter('department', value)}
        />
        <Select
          size={store.getControlSize()}
          placeholder="Status"
          clearable
          data={store.getFacetedUniqueValues('status')}
          value={(store.getColumnFilterValue('status') as string) ?? null}
          onChange={(value) => store.setColumnFilter('status', value)}
        />
        <Group gap="xs">
          <Text size="xs" c="dimmed">
            Salary
          </Text>
          {['Min', 'Max'].map((label, index) => (
            <NumberInput
              key={label}
              aria-label={`${label} salary`}
              placeholder={bounds ? `${label} $${bounds[index].toLocaleString()}` : label}
              size={store.getControlSize()}
              w={112}
              hideControls
              allowNegative={false}
              allowDecimal={false}
              prefix="$"
              thousandSeparator=","
              value={range[index] ?? ''}
              onChange={(value) => {
                const next = [...range];
                next[index] = typeof value === 'number' ? value : undefined;
                store.setColumnFilter('salary', next);
              }}
            />
          ))}
        </Group>
        <Button
          size={store.getControlSize()}
          variant="default"
          disabled={store.getColumnFilters().length === 0}
          onClick={() => store.resetColumnFilters()}
        >
          Reset
        </Button>
      </DataGrid.Toolbar>
    </DataGrid>
  );
}

export const facetedFilters: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
