import { DataGrid, DataGridProps } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';

const data = [
  { title: 'The Left Hand of Darkness', author: 'Ursula K. Le Guin' },
  { title: 'The Hitchhiker’s Guide to the Galaxy', author: 'Douglas Adams' },
  { title: 'Kindred', author: 'Octavia E. Butler' },
];

const columns = [
  { accessorKey: 'title', header: 'Title', size: 130 },
  { accessorKey: 'author', header: 'Author' },
];

function Wrapper(props: Pick<DataGridProps, 'tableLayout' | 'textOverflow'>) {
  return <DataGrid data={data} columns={columns} {...props} />;
}

const code = `
import { DataGrid } from '@mantine/data-grid';

const data = [
  { title: 'The Left Hand of Darkness', author: 'Ursula K. Le Guin' },
  { title: 'The Hitchhiker’s Guide to the Galaxy', author: 'Douglas Adams' },
  { title: 'Kindred', author: 'Octavia E. Butler' },
];

const columns = [
  { accessorKey: 'title', header: 'Title', size: 130 },
  { accessorKey: 'author', header: 'Author' },
];

function Demo() {
  return <DataGrid data={data} columns={columns} {{props}} />;
}
`;

export const tableLayout: MantineDemo = {
  type: 'configurator',
  component: Wrapper,
  code,
  controls: [
    {
      prop: 'tableLayout',
      type: 'select',
      data: ['fixed', 'auto'],
      initialValue: 'fixed',
      libraryValue: 'fixed',
    },
    {
      prop: 'textOverflow',
      type: 'select',
      data: ['ellipsis', 'wrap', 'clip'],
      initialValue: 'wrap',
      libraryValue: 'ellipsis',
    },
  ],
};
