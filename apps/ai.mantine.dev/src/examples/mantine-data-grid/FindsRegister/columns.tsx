import { CellContext } from '@tanstack/react-table';
import { DataGridColumnDef, DataGridFeatures } from '@mantine/data-grid';
import { FindActions } from './FindActions';
import { useFindsRegister } from './FindsRegister.context';
import { Find } from './types';
import { capitalize, formatDate, formatWeight, layerDepth } from './utils';

// The grid renders the grouped column's cell as the group value, also in list view where the
// weight column is not shown, so the total weight is added to the label there
function GroupValueCell({ row, getValue }: CellContext<DataGridFeatures, Find, unknown>) {
  const { listView } = useFindsRegister();
  const value = capitalize(String(getValue()));
  if (!listView || !row.getIsGrouped()) {
    return value;
  }
  const total = row
    .getLeafRows()
    .reduce((sum, leaf) => sum + (leaf.getIsGrouped() ? 0 : leaf.original.weight), 0);
  return `${value} · ${formatWeight(total)}`;
}

// Grouping is picked in the toolbar, so the column menus do not offer "Group by this column"
export const columns: DataGridColumnDef<Find>[] = [
  {
    accessorKey: 'number',
    header: 'Find number',
    size: 140,
    enableSorting: true,
    enableHiding: false,
    enableGrouping: false,
  },
  {
    accessorKey: 'trench',
    header: 'Trench',
    size: 110,
    enableSorting: true,
    enableGlobalFilter: false,
    enableGrouping: false,
    cell: GroupValueCell,
  },
  {
    accessorKey: 'layer',
    header: 'Layer',
    size: 110,
    enableSorting: true,
    enableGlobalFilter: false,
    enableGrouping: false,
    sortFn: (rowA, rowB, columnId) =>
      layerDepth(rowA.getValue<string>(columnId)) - layerDepth(rowB.getValue<string>(columnId)),
    cell: GroupValueCell,
  },
  {
    accessorKey: 'material',
    header: 'Material',
    size: 130,
    enableSorting: true,
    enableGlobalFilter: false,
    enableGrouping: false,
    filterFn: 'arrHas',
    cell: GroupValueCell,
  },
  {
    accessorKey: 'description',
    header: 'Description',
    size: 260,
    enableSorting: true,
    enableGrouping: false,
  },
  {
    accessorKey: 'weight',
    header: 'Weight',
    size: 120,
    enableSorting: true,
    enableGlobalFilter: false,
    enableGrouping: false,
    aggregationFn: 'sum',
    cell: ({ getValue }) => formatWeight(getValue<number>()),
    aggregatedCell: ({ getValue }) => formatWeight(Number(getValue())),
    meta: {
      align: 'end',
      aggregationLabel: 'Total weight',
      formatAggregatedValue: (value) => formatWeight(Number(value)),
    },
  },
  {
    accessorKey: 'condition',
    header: 'Condition',
    size: 120,
    enableSorting: true,
    enableGlobalFilter: false,
    enableGrouping: false,
    filterFn: 'equals',
    cell: ({ getValue }) => capitalize(getValue<string>()),
  },
  {
    accessorKey: 'dateFound',
    header: 'Date found',
    size: 130,
    enableSorting: true,
    enableGlobalFilter: false,
    enableGrouping: false,
    cell: ({ getValue }) => formatDate(getValue<string>()),
  },
  {
    accessorKey: 'finder',
    header: 'Finder',
    size: 140,
    enableSorting: true,
    enableGlobalFilter: false,
    enableGrouping: false,
  },
  {
    id: 'actions',
    size: 56,
    meta: { type: 'actions', label: 'Actions' },
    cell: ({ row }) => <FindActions find={row.original} />,
  },
];
