import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';
import { employees, dataCode } from './_data';

const code = ({ withRowBorders = 'true', withColumnBorders = 'false', striped = 'false' }) => `
import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { employees } from './data';

function Demo() {
  const store = useDataGrid({
    data: employees.slice(0, 5),
    columns: [
      { accessorKey: 'firstName', header: 'First name' },
      { accessorKey: 'lastName', header: 'Last name' },
      { accessorKey: 'department', header: 'Department' },
    ],
    withRowNumbers: true,
    withRowSelection: true,
  });

  return (
    <DataGrid
      store={store}
      withRowBorders=${withRowBorders === 'subtle' ? '"subtle"' : `{${withRowBorders}}`}
      withColumnBorders=${withColumnBorders === 'data' ? '"data"' : `{${withColumnBorders}}`}
      striped=${striped === 'false' ? '{false}' : `"${striped}"`}
    />
  );
}
`;

interface DemoProps {
  withRowBorders: 'true' | 'false' | 'subtle';
  withColumnBorders: 'true' | 'false' | 'data';
  striped: 'false' | 'odd' | 'even';
}

function Demo({ withRowBorders, withColumnBorders, striped }: DemoProps) {
  const store = useDataGrid({
    data: employees.slice(0, 5),
    columns: [
      { accessorKey: 'firstName', header: 'First name' },
      { accessorKey: 'lastName', header: 'Last name' },
      { accessorKey: 'department', header: 'Department' },
    ],
    withRowNumbers: true,
    withRowSelection: true,
  });

  return (
    <DataGrid
      store={store}
      withRowBorders={withRowBorders === 'subtle' ? 'subtle' : withRowBorders === 'true'}
      withColumnBorders={withColumnBorders === 'data' ? 'data' : withColumnBorders === 'true'}
      striped={striped !== 'false' && striped}
    />
  );
}

export const separators: MantineDemo = {
  type: 'configurator',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
  controls: [
    {
      prop: 'withRowBorders',
      type: 'segmented',
      data: ['true', 'false', 'subtle'],
      initialValue: 'true',
      libraryValue: 'true',
    },
    {
      prop: 'withColumnBorders',
      type: 'segmented',
      data: ['false', 'true', 'data'],
      initialValue: 'false',
      libraryValue: 'false',
    },
    {
      prop: 'striped',
      type: 'segmented',
      data: ['false', 'odd', 'even'],
      initialValue: 'false',
      libraryValue: 'false',
    },
  ],
};
