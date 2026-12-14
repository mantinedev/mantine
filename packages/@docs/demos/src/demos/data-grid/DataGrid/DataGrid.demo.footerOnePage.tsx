import { useState } from 'react';
import { Switch } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';

const code = `
import { useState } from 'react';
import { Switch } from '@mantine/core';
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';

const data = employees.slice(0, 3);

function Demo() {
  const [hideWithOnePage, setHideWithOnePage] = useState(true);
  const store = useDataGrid({
    data,
    columns: [
      { accessorKey: 'firstName', header: 'First name' },
      { accessorKey: 'department', header: 'Department' },
    ],
    pageSize: 5,
  });

  return (
    <>
      <Switch
        mb="md"
        label="Hide pagination on one page"
        checked={hideWithOnePage}
        onChange={(event) => setHideWithOnePage(event.currentTarget.checked)}
      />
      <DataGrid store={store}>
        <DataGrid.Footer hideWithOnePage={hideWithOnePage} />
      </DataGrid>
    </>
  );
}
`;

const data = employees.slice(0, 3);

function Demo() {
  const [hideWithOnePage, setHideWithOnePage] = useState(true);
  const store = useDataGrid({
    data,
    columns: [
      { accessorKey: 'firstName', header: 'First name' },
      { accessorKey: 'department', header: 'Department' },
    ],
    pageSize: 5,
  });

  return (
    <>
      <Switch
        mb="md"
        label="Hide pagination on one page"
        checked={hideWithOnePage}
        onChange={(event) => setHideWithOnePage(event.currentTarget.checked)}
      />
      <DataGrid store={store}>
        <DataGrid.Footer hideWithOnePage={hideWithOnePage} />
      </DataGrid>
    </>
  );
}

export const footerOnePage: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
