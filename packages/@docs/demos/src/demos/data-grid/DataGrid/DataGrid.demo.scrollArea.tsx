import { DataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { employees, dataCode } from './_data';

const code = `
import { DataGrid } from '@mantine/data-grid';
import { employees } from './data';

function Demo() {
  return (
    <DataGrid
      data={employees}
      columns={[
        { accessorKey: 'firstName', header: 'First name' },
        { accessorKey: 'lastName', header: 'Last name' },
        { accessorKey: 'department', header: 'Department' },
      ]}
      height={180}
      stickyHeader
      scrollAreaProps={{ type: 'always', scrollbars: 'y', offsetScrollbars: 'y' }}
    />
  );
}
`;

function Demo() {
  return (
    <DataGrid
      data={employees}
      columns={[
        { accessorKey: 'firstName', header: 'First name' },
        { accessorKey: 'lastName', header: 'Last name' },
        { accessorKey: 'department', header: 'Department' },
      ]}
      height={180}
      stickyHeader
      scrollAreaProps={{ type: 'always', scrollbars: 'y', offsetScrollbars: 'y' }}
    />
  );
}

export const scrollArea: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
