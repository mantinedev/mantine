import {
  aggregationFns,
  createExpandedRowModel,
  createFacetedMinMaxValues,
  createFacetedRowModel,
  createFacetedUniqueValues,
  createFilteredRowModel,
  createGroupedRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFns,
  metaHelper,
  sortFns,
  stockFeatures,
  Table,
  TableFeatures,
  tableFeatures,
} from '@tanstack/react-table';
import type { DataGridColumnMeta } from './DataGrid.types';
import { editingFeature } from './editing-feature';

const metaSlots = {
  columnMeta: metaHelper<DataGridColumnMeta<any, any>>(),
  filterFns,
  sortFns,
  aggregationFns,
};

/** Exposes only enabled filter inputs to TanStack's shared row model, without changing table state. */
function getFilteredRowModel(table: Table<TableFeatures, any>) {
  const modelTable: typeof table = Object.create(table, {
    atoms: {
      value: {
        ...table.atoms,
        get columnFilters() {
          return table.options.enableColumnFilters === false
            ? undefined
            : table.atoms.columnFilters;
        },
        get globalFilter() {
          return table.options.enableGlobalFilter === false ? undefined : table.atoms.globalFilter;
        },
      },
    },
  });
  return createFilteredRowModel<TableFeatures>()(modelTable);
}

function getFacetedRowModel(table: Table<TableFeatures, any>, columnId: string) {
  const getModel = createFacetedRowModel<TableFeatures>()(table, columnId);
  return () => (table.options.manualFiltering ? table.getPreFilteredRowModel() : getModel());
}

/**
 * The complete feature set registered on every DataGrid table.
 *
 * TanStack Table keeps the features passed at construction for the table's
 * lifetime, so every row model is always registered and the stages of disabled
 * features are bypassed through the `manual*` table options instead.
 */
export const dataGridFeatures = tableFeatures({
  ...stockFeatures,
  ...metaSlots,
  editingFeature,
  sortedRowModel: createSortedRowModel(),
  filteredRowModel: getFilteredRowModel,
  paginatedRowModel: createPaginatedRowModel(),
  expandedRowModel: createExpandedRowModel(),
  groupedRowModel: createGroupedRowModel(),
  facetedRowModel: getFacetedRowModel,
  facetedUniqueValues: createFacetedUniqueValues(),
  facetedMinMaxValues: createFacetedMinMaxValues(),
});

export type DataGridFeatures = typeof dataGridFeatures;
