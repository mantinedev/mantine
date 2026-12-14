import { Column } from '@tanstack/react-table';
import { useDataGridContext } from '../DataGrid.context';
import { isEmptyFilterValue } from '../filters/is-empty-filter-value';
import { getColumnLabel } from '../get-column-label';
import type { DataGridFacetedValue } from '../hooks';
import type { DataGridFeatures } from '../table-features';

export interface UseDataGridColumnFilterReturn<TValue = unknown> {
  /** Column the filter is bound to */
  column: Column<DataGridFeatures, any, unknown>;

  /** Human-readable column label: `meta.label`, then a string `header`, then the column id */
  label: string;

  /** Current filter value of the column, `undefined` when the column is not filtered */
  value: TValue | undefined;

  /** Whether the column has a filter value */
  active: boolean;

  /** Sets the filter value, `undefined`, `null` and `''` remove the filter */
  setValue: (value: TValue | undefined) => void;

  /** Removes the filter */
  clear: () => void;

  /** Unique values of the column shaped for `Select` and `MultiSelect` data, empty unless `withFaceting` is set */
  getFacetedUniqueValues: () => DataGridFacetedValue[];

  /** Numeric `[min, max]` of the column, `undefined` unless `withFaceting` is set */
  getFacetedMinMaxValues: () => [number, number] | undefined;
}

/** Reads and updates the filter of one column, must be used inside `DataGrid` */
export function useDataGridColumnFilter<TValue = unknown>(
  columnId: string
): UseDataGridColumnFilterReturn<TValue> {
  const ctx = useDataGridContext();
  const column = ctx.table.getColumn(columnId);

  if (!column) {
    throw new Error(`[@mantine/data-grid] Column with id "${columnId}" was not found`);
  }

  const value = ctx.store.getColumnFilterValue(columnId) as TValue | undefined;

  return {
    column,
    label: getColumnLabel(column),
    value,
    active: !isEmptyFilterValue(value),
    setValue: (nextValue) => ctx.store.setColumnFilter(columnId, nextValue),
    clear: () => ctx.store.setColumnFilter(columnId, undefined),
    getFacetedUniqueValues: () => ctx.store.getFacetedUniqueValues(columnId),
    getFacetedMinMaxValues: () => ctx.store.getFacetedMinMaxValues(columnId),
  };
}
