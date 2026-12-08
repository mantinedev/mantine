import { constructFilterFn, FilterFn } from '@tanstack/react-table';
import { DataGridFeatures } from '../table-features';
import { createOperatorFilterFn, numberOperators, stringOperators } from './filter-operators';

/** Column `filterFn` for `DataGrid.TextFilter`, applies `stringOperators` to an `{ operator, value }` filter value */
export const textFilterFn: FilterFn<DataGridFeatures, any> =
  createOperatorFilterFn(stringOperators);

/** Column `filterFn` for `DataGrid.NumberFilter`, applies `numberOperators` to an `{ operator, value }` filter value */
export const numberFilterFn: FilterFn<DataGridFeatures, any> =
  createOperatorFilterFn(numberOperators);

/** Column `filterFn` for `DataGrid.SelectFilter`, keeps rows whose cell value (or one of its items) equals one of the selected values */
export const selectFilterFn: FilterFn<DataGridFeatures, any> = constructFilterFn({
  filter: (dataValue, filterValue) => {
    const selected = (Array.isArray(filterValue) ? filterValue : [filterValue])
      .filter((value) => value !== undefined && value !== null && value !== '')
      .map(String);

    if (selected.length === 0) {
      return true;
    }

    const cellValues = Array.isArray(dataValue) ? dataValue : [dataValue];
    return cellValues.some((value) => selected.includes(String(value)));
  },
});
