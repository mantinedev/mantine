import { DataGrid, DataGridProps } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { dataCode, employees } from './_data';

function Wrapper(props: Pick<DataGridProps, 'loading' | 'loadingVariant' | 'loadingBarPosition'>) {
  return (
    <DataGrid
      data={employees.slice(0, 6)}
      columns={[
        { accessorKey: 'firstName', header: 'First Name' },
        { accessorKey: 'lastName', header: 'Last Name' },
        { accessorKey: 'department', header: 'Department' },
        { accessorKey: 'salary', header: 'Salary', meta: { align: 'end' } },
      ]}
      skeletonRowCount={6}
      {...props}
    />
  );
}

const code = `
import { DataGrid } from '@mantine/data-grid';
import { employees } from './data';

function Demo() {
  return (
    <DataGrid
      data={employees.slice(0, 6)}
      columns={[
        { accessorKey: 'firstName', header: 'First Name' },
        { accessorKey: 'lastName', header: 'Last Name' },
        { accessorKey: 'department', header: 'Department' },
        { accessorKey: 'salary', header: 'Salary', meta: { align: 'end' } },
      ]}
      skeletonRowCount={6}
      {{props}}
    />
  );
}
`;

export const loadingVariants: MantineDemo = {
  type: 'configurator',
  component: Wrapper,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
  controls: [
    { prop: 'loading', type: 'boolean', initialValue: true, libraryValue: false },
    {
      prop: 'loadingVariant',
      type: 'segmented',
      data: ['overlay', 'bar', 'skeleton'],
      initialValue: 'bar',
      libraryValue: 'overlay',
    },
    {
      prop: 'loadingBarPosition',
      type: 'segmented',
      data: ['header', 'top', 'bottom'],
      initialValue: 'header',
      libraryValue: 'header',
    },
  ],
};
