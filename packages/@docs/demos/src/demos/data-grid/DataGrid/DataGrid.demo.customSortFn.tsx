import { DataGrid, useDataGrid } from '@mantine/data-grid';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { DataGrid, useDataGrid } from '@mantine/data-grid';

const priorityRank = { Low: 1, Medium: 2, High: 3 };
const data = [
  { task: 'Review release notes', priority: 'Medium' },
  { task: 'Fix checkout', priority: 'High' },
  { task: 'Update onboarding guide', priority: 'Low' },
] satisfies { task: string; priority: keyof typeof priorityRank }[];

function Demo() {
  const store = useDataGrid({
    data,
    columns: [
      { accessorKey: 'task', header: 'Task' },
      {
        accessorKey: 'priority',
        header: 'Priority',
        enableSorting: true,
        sortFn: (a, b) => priorityRank[a.original.priority] - priorityRank[b.original.priority],
      },
    ],
  });

  return <DataGrid store={store} />;
}
`;

const priorityRank = { Low: 1, Medium: 2, High: 3 };
const data = [
  { task: 'Review release notes', priority: 'Medium' },
  { task: 'Fix checkout', priority: 'High' },
  { task: 'Update onboarding guide', priority: 'Low' },
] satisfies { task: string; priority: keyof typeof priorityRank }[];

function Demo() {
  const store = useDataGrid({
    data,
    columns: [
      { accessorKey: 'task', header: 'Task' },
      {
        accessorKey: 'priority',
        header: 'Priority',
        enableSorting: true,
        sortFn: (a, b) => priorityRank[a.original.priority] - priorityRank[b.original.priority],
      },
    ],
  });

  return <DataGrid store={store} />;
}

export const customSortFn: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};
