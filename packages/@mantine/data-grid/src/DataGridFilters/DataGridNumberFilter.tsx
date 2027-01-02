import { useState } from 'react';
import {
  factory,
  Factory,
  NumberInput,
  NumberInputProps,
  SegmentedControl,
  useProps,
} from '@mantine/core';
import { useDataGridContext } from '../DataGrid.context';
import { FilterOperator, numberOperators } from '../filters/filter-operators';
import { formatLabel } from '../format-label';
import {
  DataGridFilterChip,
  DataGridFilterChipProps,
  DataGridFilterChipStylesNames,
} from './DataGridFilterChip';
import { renderOperatorLabel } from './operator-label';
import { useOperatorFilter } from './use-operator-filter';
import classes from '../DataGrid.module.css';

export interface DataGridNumberFilterProps extends Omit<
  DataGridFilterChipProps,
  'value' | 'operator' | 'active' | 'onClear' | 'children'
> {
  /** Id of the column to filter, the column must use `numberFilterFn` or `createOperatorFilterFn` with the same `operators` */
  column: string;

  /** Chip label, the column label by default */
  label?: React.ReactNode;

  /** Operators the user can choose from, @default numberOperators */
  operators?: FilterOperator[];

  /** Operator selected before the user picks one, the first operator by default */
  defaultOperator?: string;

  /** Placeholder of the value input, the faceted `min – max` range when `withFaceting` is set, then `labels.filterValuePlaceholder` */
  placeholder?: string;

  /** Formats the value displayed in the chip, `String(value)` by default */
  formatValue?: (value: number) => React.ReactNode;

  /** Props passed down to the value `NumberInput` */
  numberInputProps?: Partial<NumberInputProps>;
}

export type DataGridNumberFilterFactory = Factory<{
  props: DataGridNumberFilterProps;
  ref: HTMLDivElement;
  stylesNames: DataGridFilterChipStylesNames;
  compound: true;
}>;

const defaultProps = {
  operators: numberOperators,
} satisfies Partial<DataGridNumberFilterProps>;

export const DataGridNumberFilter = factory<DataGridNumberFilterFactory>((props) => {
  const {
    column,
    label,
    operators,
    defaultOperator,
    placeholder,
    formatValue,
    numberInputProps,
    clearButtonProps,
    ...others
  } = useProps('DataGridNumberFilter', defaultProps, props);

  const ctx = useDataGridContext();
  const { filter, operator, value, active, setValue, setOperator } = useOperatorFilter(
    column,
    operators,
    defaultOperator
  );
  const valuePlaceholder =
    placeholder ??
    filter.getFacetedMinMaxValues()?.join(' – ') ??
    ctx.labels.filterValuePlaceholder;
  const [draft, setDraft] = useState<{ text: string; base: unknown } | null>(null);
  const inputValue =
    draft && draft.base === value ? draft.text : typeof value === 'number' ? value : '';
  const displayValue =
    typeof value === 'number' && formatValue ? formatValue(value) : String(value ?? '');

  return (
    <DataGridFilterChip
      label={label ?? filter.label}
      operator={operator && !operator.valueless ? renderOperatorLabel(operator) : undefined}
      value={operator?.valueless ? operator.label : displayValue}
      active={active}
      onClear={filter.clear}
      clearButtonProps={{
        'aria-label': formatLabel(ctx.labels.clearColumnFilter, { column: filter.label }),
        ...clearButtonProps,
      }}
      {...others}
    >
      <SegmentedControl
        size={ctx.store.controlSize}
        fullWidth
        aria-label={ctx.labels.filterOperator}
        data={operators.map((item) => ({ value: item.value, label: renderOperatorLabel(item) }))}
        value={operator?.value}
        onChange={setOperator}
      />
      <NumberInput
        size={ctx.store.controlSize}
        placeholder={valuePlaceholder}
        aria-label={ctx.labels.filterValuePlaceholder}
        data-autofocus
        disabled={operator?.valueless}
        {...numberInputProps}
        value={inputValue}
        onChange={(nextValue) => {
          numberInputProps?.onChange?.(nextValue);
          if (typeof nextValue === 'number') {
            setDraft(null);
            setValue(nextValue);
          } else if (nextValue === '') {
            setDraft(null);
            setValue(undefined);
          } else {
            setDraft({ text: nextValue, base: value });
          }
        }}
      />
    </DataGridFilterChip>
  );
});

DataGridNumberFilter.classes = classes;
DataGridNumberFilter.displayName = '@mantine/data-grid/DataGridNumberFilter';
