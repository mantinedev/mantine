import { DataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';

const books = [
  { title: 'A Wizard of Earthsea', author: 'Ursula K. Le Guin', price: 18 },
  { title: 'Kindred', author: 'Octavia E. Butler', price: 12 },
  { title: 'Piranesi', author: 'Susanna Clarke', price: 15 },
];

const code = `
import { DataGrid } from '@mantine/data-grid';

const books = [
  { title: 'A Wizard of Earthsea', author: 'Ursula K. Le Guin', price: 18 },
  { title: 'Kindred', author: 'Octavia E. Butler', price: 12 },
  { title: 'Piranesi', author: 'Susanna Clarke', price: 15 },
];

function Demo() {
  return (
    <DataGrid
      data={books}
      columns={[
        { accessorKey: 'title', header: 'Title' },
        { accessorKey: 'author', header: 'Author' },
        { accessorKey: 'price', header: 'Price', enableSorting: true },
      ]}
    />
  );
}
`;

function Demo() {
  return (
    <DataGrid
      data={books}
      columns={[
        { accessorKey: 'title', header: 'Title' },
        { accessorKey: 'author', header: 'Author' },
        { accessorKey: 'price', header: 'Price', enableSorting: true },
      ]}
    />
  );
}

export const quickStart: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};
