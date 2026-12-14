import { useState } from 'react';
import { Checkbox, Stack } from '@mantine/core';
import { DataGrid, type DataGridColumnDef, useDataGrid } from './index';

export default { title: 'DataGrid' };

const employees = [
  { name: 'Alice', team: 'Design' },
  { name: 'Bob', team: 'Sales' },
  { name: 'Carol', team: 'Support' },
];

const columns: DataGridColumnDef<(typeof employees)[number]>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'team', header: 'Team' },
];

export function ToggleGlobalFilterFacets() {
  const [enabled, setEnabled] = useState(true);
  const store = useDataGrid({
    data: employees,
    columns,
    withFaceting: true,
    withGlobalFilter: enabled,
    globalFilter: 'Bob',
  });

  return (
    <Stack maw={640} p="md">
      <Checkbox
        label="Filter employees by Bob"
        checked={enabled}
        onChange={(event) => setEnabled(event.currentTarget.checked)}
      />
      <DataGrid store={store} />
      <output aria-label="Team facets">
        Teams:{' '}
        {store
          .getFacetedUniqueValues('team')
          .map((item) => item.label)
          .join(', ')}
      </output>
    </Stack>
  );
}
