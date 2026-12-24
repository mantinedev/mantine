import { useState } from 'react';
import { Column } from '@tanstack/react-table';
import { factory, Factory, TextInput, useProps } from '@mantine/core';
import { useUncontrolled } from '@mantine/hooks';
import { useDataGridContext } from '../DataGrid.context';
import { isEmptyFilterValue } from '../filters/is-empty-filter-value';
import { formatLabel } from '../format-label';
import type { DataGridFeatures } from '../table-features';
import {
  DataGridFilterChip,
  DataGridFilterChipProps,
  DataGridFilterChipStylesNames,
} from './DataGridFilterChip';
import { FilterOption, FilterOptions } from './FilterOptions';
import { useDataGridColumnFilter } from './use-data-grid-column-filter';
import classes from '../DataGrid.module.css';

export interface DataGridSelectFilterItem {
  /** Value written to the column filter */
  value: string;

  /** Option label */
  label: string;
}

export interface DataGridSelectFilterProps extends Omit<
  DataGridFilterChipProps,
  'value' | 'operator' | 'active' | 'onClear' | 'children'
> {
  /** Id of the column to filter, the column must use `selectFilterFn` */
  column: string;

  /** Chip label, the column label by default */
  label?: React.ReactNode;

  /** Options, by default the unique values of the column, which requires `withFaceting` */
  data?: (string | DataGridSelectFilterItem)[];

  /** Whether several options can be selected: the filter value is an array when set and a string otherwise, @default true */
  multiple?: boolean;

  /** Renders an input that searches the options, @default false */
  searchable?: boolean;

  /** Renders the number of rows next to each option, requires `withFaceting`, @default true */
  withCounts?: boolean;

  /** Maximum number of selected labels displayed in the chip before they are replaced with `labels.filterSelectedCount`, @default 2 */
  maxDisplayedValues?: number;
}

export type DataGridSelectFilterFactory = Factory<{
  props: DataGridSelectFilterProps;
  ref: HTMLDivElement;
  stylesNames: DataGridFilterChipStylesNames;
  compound: true;
}>;

const defaultProps = {
  multiple: true,
  searchable: false,
  withCounts: true,
  maxDisplayedValues: 2,
} satisfies Partial<DataGridSelectFilterProps>;

function getFacetCounts(column: Column<DataGridFeatures, any, unknown>) {
  const counts = new Map<string, number>();

  for (const [key, count] of column.getFacetedUniqueValues()) {
    for (const item of Array.isArray(key) ? key : [key]) {
      counts.set(String(item), (counts.get(String(item)) ?? 0) + count);
    }
  }

  return counts;
}

export const DataGridSelectFilter = factory<DataGridSelectFilterFactory>((props) => {
  const {
    column,
    label,
    data,
    multiple,
    searchable,
    withCounts,
    maxDisplayedValues,
    clearButtonProps,
    controlProps,
    popoverProps,
    ...others
  } = useProps('DataGridSelectFilter', defaultProps, props);

  const ctx = useDataGridContext();
  const filter = useDataGridColumnFilter<string | string[]>(column);
  const [opened, setOpened] = useUncontrolled({
    value: popoverProps?.opened,
    defaultValue: popoverProps?.defaultOpened,
    finalValue: false,
    onChange: popoverProps?.onChange,
  });
  const [search, setSearch] = useState('');

  const counts = withCounts && ctx.store.withFaceting ? getFacetCounts(filter.column) : null;
  const items: DataGridSelectFilterItem[] = (data ?? filter.getFacetedUniqueValues()).map((item) =>
    typeof item === 'string' ? { value: item, label: item } : item
  );
  const selected = (Array.isArray(filter.value) ? filter.value : [filter.value])
    .filter((value) => !isEmptyFilterValue(value))
    .map(String);

  const query = search.trim().toLowerCase();
  const options: FilterOption[] = items
    .filter((item) => !query || item.label.toLowerCase().includes(query))
    .map((item) => ({ ...item, count: counts ? (counts.get(item.value) ?? 0) : undefined }));

  const selectedLabels = selected.map(
    (value) => items.find((item) => item.value === value)?.label ?? value
  );
  const displayValue =
    selected.length > maxDisplayedValues
      ? formatLabel(ctx.labels.filterSelectedCount, { count: selected.length })
      : selectedLabels.join(', ');

  const handleToggle = (value: string) => {
    if (!multiple) {
      filter.setValue(value);
      setOpened(false);
      return;
    }

    const next = selected.includes(value)
      ? selected.filter((item) => item !== value)
      : [...selected, value];
    filter.setValue(next.length > 0 ? next : undefined);
  };

  return (
    <DataGridFilterChip
      label={label ?? filter.label}
      value={displayValue}
      active={selected.length > 0}
      onClear={filter.clear}
      clearButtonProps={{
        'aria-label': formatLabel(ctx.labels.clearColumnFilter, { column: filter.label }),
        ...clearButtonProps,
      }}
      controlProps={{
        ...controlProps,
        onClick: (event) => {
          controlProps?.onClick?.(event);
          setOpened(!opened);
        },
      }}
      popoverProps={{ returnFocus: !multiple, ...popoverProps, opened, onChange: setOpened }}
      {...others}
    >
      {searchable && (
        <TextInput
          size={ctx.store.controlSize}
          placeholder={ctx.labels.filterSearchPlaceholder}
          aria-label={ctx.labels.filterSearchPlaceholder}
          data-autofocus
          value={search}
          onChange={(event) => setSearch(event.currentTarget.value)}
        />
      )}
      {options.length > 0 ? (
        <FilterOptions
          type={multiple ? 'checkbox' : 'radio'}
          aria-label={filter.label}
          options={options}
          selected={selected}
          onToggle={handleToggle}
        />
      ) : (
        <div className={classes.filterOptionsEmpty}>{ctx.labels.filterNothingFound}</div>
      )}
    </DataGridFilterChip>
  );
});

DataGridSelectFilter.classes = classes;
DataGridSelectFilter.displayName = '@mantine/data-grid/DataGridSelectFilter';
