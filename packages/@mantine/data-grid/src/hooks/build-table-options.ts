import { RowData, Table, TableFeature, TableOptions, TableState } from '@tanstack/react-table';
import { filterProps } from '@mantine/core';
import type { DataGridColumnDef, DataGridRow } from '../DataGrid.types';
import { dataGridFeatures, DataGridFeatures } from '../table-features';
import type { DataGridFeatureFlags } from './infer-feature-flags';
import type { UseDataGridOptions } from './use-data-grid.types';
import type { UtilityColumnState } from './use-utility-column-state';

type UtilityOverrides<TData extends RowData> = Omit<
  UtilityColumnState<TData>,
  'utilityColumns' | 'unforcedColumnOrder'
>;

type RowPredicate<TData extends RowData> = boolean | ((row: DataGridRow<TData>) => boolean);

function resolveRowPredicate<TData extends RowData>(
  predicate: RowPredicate<TData>,
  row: DataGridRow<TData>
) {
  return typeof predicate === 'function' ? predicate(row) : predicate;
}

type WrappedRowPredicate = (row: DataGridRow<any>) => boolean;

/**
 * Wrapped predicates are cached per source predicate: body rows are memoized on the identity of
 * these options, a new closure on every render would re-render every row on every state change.
 */
function createPredicateWrapper(
  wrap: (predicate: RowPredicate<any>) => WrappedRowPredicate
): <TData extends RowData>(predicate: RowPredicate<TData>) => (row: DataGridRow<TData>) => boolean {
  const cache = new WeakMap<WrappedRowPredicate, WrappedRowPredicate>();
  const whenTrue = wrap(true);
  const whenFalse = wrap(false);

  const getWrapped = (predicate: RowPredicate<any>) => {
    if (typeof predicate !== 'function') {
      return predicate ? whenTrue : whenFalse;
    }
    let wrapped = cache.get(predicate);
    if (!wrapped) {
      wrapped = wrap(predicate);
      cache.set(predicate, wrapped);
    }
    return wrapped;
  };

  return getWrapped as <TData extends RowData>(
    predicate: RowPredicate<TData>
  ) => (row: DataGridRow<TData>) => boolean;
}

const excludeGroupRows = createPredicateWrapper(
  (predicate) => (row) => !row.getIsGrouped() && resolveRowPredicate(predicate, row)
);

const includeGroupRows = createPredicateWrapper(
  (predicate) => (row) => row.getIsGrouped() || resolveRowPredicate(predicate, row)
);

const alwaysExpandable = () => true;

const selectableCell = (cell: { row: { getIsGrouped: () => boolean } }) => !cell.row.getIsGrouped();

function getRowSelectionOptions<TData extends RowData>(
  options: UseDataGridOptions<TData>,
  withGrouping: boolean
) {
  return {
    enableRowSelection: withGrouping
      ? excludeGroupRows(options.enableRowSelection ?? true)
      : (options.enableRowSelection ?? true),
    enableMultiRowSelection:
      withGrouping && typeof options.enableMultiRowSelection === 'function'
        ? includeGroupRows(options.enableMultiRowSelection)
        : options.enableMultiRowSelection,
    enableSubRowSelection:
      withGrouping && options.enableSubRowSelection !== undefined
        ? includeGroupRows(options.enableSubRowSelection)
        : options.enableSubRowSelection,
  };
}

export function getControlledState<TData extends RowData>(
  options: UseDataGridOptions<TData>,
  utility: UtilityOverrides<TData>
): Partial<TableState<DataGridFeatures>> {
  const state = filterProps<Partial<TableState<DataGridFeatures>>>({
    sorting: options.sorting,
    columnFilters: options.columnFilters,
    globalFilter: options.globalFilter,
    pagination: options.pagination,
    columnSizing: options.columnSizing,
    columnPinning: utility.columnPinning,
    columnVisibility: options.columnVisibility,
    columnOrder: utility.tableColumnOrder,
    rowSelection: options.rowSelection,
    expanded: options.expanded,
    grouping: options.grouping,
    rowPinning: options.rowPinning,
    cellSelection: options.cellSelection,
    editing: options.editing,
  });

  const tableOptionsState = options.tableOptions?.state;
  if (!tableOptionsState) {
    return state;
  }

  return {
    ...state,
    ...tableOptionsState,
    ...filterProps({
      columnOrder: utility.tableColumnOrder,
      columnPinning: utility.columnPinning,
    }),
  };
}

interface BuildTableOptionsInput<TData extends RowData> {
  options: UseDataGridOptions<TData>;
  flags: DataGridFeatureFlags;
  columns: DataGridColumnDef<TData>[];
  controlledState: Partial<TableState<DataGridFeatures>>;
  utility: UtilityOverrides<TData>;
  dir: 'ltr' | 'rtl';
}

export function buildTableOptions<TData extends RowData>({
  options,
  flags,
  columns,
  controlledState,
  utility,
  dir,
}: BuildTableOptionsInput<TData>): TableOptions<DataGridFeatures, TData> {
  const { tableOptions } = options;
  const manualFiltering = tableOptions?.manualFiltering ?? options.manualFiltering;

  const tableConfig: TableOptions<DataGridFeatures, TData> = {
    data: options.data,
    columns,
    getRowId: options.getRowId,
    features: dataGridFeatures,

    manualSorting: !flags.withSorting || options.manualSorting,
    manualFiltering: !(flags.withFiltering || flags.withGlobalFilter) || options.manualFiltering,
    manualGrouping: !flags.withGrouping,
    manualExpanding:
      !(flags.withRowExpansion || flags.withGrouping || flags.withTreeData) ||
      options.manualExpanding,
    manualPagination: !flags.withPagination || options.manualPagination,

    ...(!manualFiltering &&
      (flags.withFiltering || flags.withGlobalFilter) && {
        enableColumnFilters: flags.withFiltering,
        enableGlobalFilter: flags.withGlobalFilter,
      }),
    ...(flags.withSorting && {
      enableSortingRemoval: options.enableSortingRemoval,
      sortDescFirst: options.sortDescFirst,
      enableMultiSort: options.enableMultiSort,
      maxMultiSortColCount: options.maxMultiSortColCount,
    }),
    ...(options.globalFilterFn && { globalFilterFn: options.globalFilterFn }),
    ...(flags.withPagination && {
      rowCount: options.rowCount,
      pageCount: options.pageCount,
      autoResetPageIndex: options.autoResetPageIndex,
    }),
    ...(flags.withColumnResizing && {
      enableColumnResizing: true,
      columnResizeMode: options.columnResizeMode ?? 'onEnd',
      columnResizeDirection: options.columnResizeDirection ?? dir,
    }),
    ...(flags.withColumnPinning && { enableColumnPinning: true }),
    ...(flags.withRowPinning && {
      enableRowPinning: options.enableRowPinning ?? true,
      keepPinnedRows: options.keepPinnedRows,
    }),
    ...(flags.withRowSelection && getRowSelectionOptions(options, flags.withGrouping)),
    ...(flags.withGrouping && {
      autoResetExpanded: false,
      groupedColumnMode: utility.withGroupedReorder ? false : options.groupedColumnMode,
    }),
    ...(options.getSubRows && { getSubRows: options.getSubRows }),
    ...(options.getRowCanExpand
      ? { getRowCanExpand: options.getRowCanExpand }
      : flags.withRowExpansion && !flags.withTreeData
        ? { getRowCanExpand: alwaysExpandable }
        : {}),
    paginateExpandedRows: options.paginateExpandedRows,
    filterFromLeafRows: options.filterFromLeafRows,
    maxLeafRowFilterDepth: options.maxLeafRowFilterDepth,
    enableCellSelection: flags.withCellSelection ? selectableCell : false,
    ...(flags.withEditing && {
      editingMode: options.editingMode,
      editTrigger: options.editTrigger,
      cellEditOnBlur: options.cellEditOnBlur,
      onEditStart: options.onEditStart,
      onEditSave: options.onEditSave,
      onEditSaveError: options.onEditSaveError,
      onEditCancel: options.onEditCancel,
    }),
    ...(options.getCellStatus && { getCellStatus: options.getCellStatus }),

    onSortingChange: options.onSortingChange,
    onColumnFiltersChange: options.onColumnFiltersChange,
    onGlobalFilterChange: options.onGlobalFilterChange,
    onPaginationChange: options.onPaginationChange,
    onColumnSizingChange: options.onColumnSizingChange,
    onColumnPinningChange: utility.onColumnPinningChange,
    onColumnVisibilityChange: options.onColumnVisibilityChange,
    onColumnOrderChange: utility.onColumnOrderChange,
    onRowSelectionChange: options.onRowSelectionChange,
    onExpandedChange: options.onExpandedChange,
    onGroupingChange: options.onGroupingChange,
    onRowPinningChange: options.onRowPinningChange,
    onCellSelectionChange: options.onCellSelectionChange,
    onEditingChange: options.onEditingChange,

    ...tableOptions,
    ...(Object.keys(controlledState).length > 0 && { state: controlledState }),
    ...(flags.withPagination && {
      initialState: {
        ...tableOptions?.initialState,
        pagination: {
          pageIndex: 0,
          pageSize: options.pageSize ?? 10,
          ...tableOptions?.initialState?.pagination,
        },
      },
    }),
  };

  return filterProps(tableConfig) as TableOptions<DataGridFeatures, TData>;
}

export function getDefaultTableOptions<TData extends RowData>(
  table: Table<DataGridFeatures, TData>
): Record<string, unknown> {
  const defaults: Record<string, unknown> = {};
  for (const feature of Object.values(table._features)) {
    Object.assign(defaults, (feature as TableFeature).getDefaultTableOptions?.(table));
  }
  return defaults;
}

export function resetRemovedOptions<TData extends RowData>(
  nextOptions: TableOptions<DataGridFeatures, TData>,
  previousOptions: object | undefined,
  getDefaults: () => Record<string, unknown>
): TableOptions<DataGridFeatures, TData> {
  if (!previousOptions) {
    return nextOptions;
  }
  const result: Record<string, unknown> = { ...nextOptions };
  let defaults: Record<string, unknown> | null = null;
  for (const key of Object.keys(previousOptions)) {
    if (!(key in result)) {
      defaults ??= getDefaults();
      result[key] = defaults[key];
    }
  }
  return result as unknown as TableOptions<DataGridFeatures, TData>;
}
