import { DataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { DataGrid } from '@mantine/data-grid';

const columns = Array.from({ length: 100 }, (_, i) => ({
  accessorKey: String(i),
  header: \`Week \${i + 1}\`,
  size: 100,
}));

const data = Array.from({ length: 8 }, (_, row) =>
  Object.fromEntries(columns.map((col, i) => [col.accessorKey, (row + 1) * (i + 1)]))
);

function Demo() {
  return <DataGrid columns={columns} data={data} withScrollArea virtualize="columns" height={320} />;
}
`;

const columns = Array.from({ length: 100 }, (_, i) => ({
  accessorKey: String(i),
  header: `Week ${i + 1}`,
  size: 100,
}));

const data = Array.from({ length: 8 }, (_, row) =>
  Object.fromEntries(columns.map((col, i) => [col.accessorKey, (row + 1) * (i + 1)]))
);

function Demo() {
  return (
    <DataGrid columns={columns} data={data} withScrollArea virtualize="columns" height={320} />
  );
}

export const virtualColumns: MantineDemo = { type: 'code', component: Demo, code };
