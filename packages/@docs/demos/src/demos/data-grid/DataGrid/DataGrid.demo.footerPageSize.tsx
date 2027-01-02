import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';

const code = `
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First name' },
      { accessorKey: 'department', header: 'Department' },
    ],
    pageSize: 5,
  });

  const pageRows = Math.min(store.pagination.pageSize, employees.length);
  return (
    <DataGrid store={store} minHeight={36 + pageRows * 32}>
      <DataGrid.Footer pageSizeOptions={[5, 10, 25]} selectProps={{ w: 130 }} />
    </DataGrid>
  );
}
`;

function Demo() {
  const store = useDataGrid({
    data: employees,
    columns: [
      { accessorKey: 'firstName', header: 'First name' },
      { accessorKey: 'department', header: 'Department' },
    ],
    pageSize: 5,
  });

  const pageRows = Math.min(store.pagination.pageSize, employees.length);
  return (
    <DataGrid store={store} minHeight={36 + pageRows * 32}>
      <DataGrid.Footer pageSizeOptions={[5, 10, 25]} selectProps={{ w: 130 }} />
    </DataGrid>
  );
}

export const footerPageSize: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
