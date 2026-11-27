import { factory, Factory, TextInput, TextInputProps, useProps } from '@mantine/core';
import { useDataGridContext } from '../DataGrid.context';
import { FilterOperator, stringOperators } from '../filters/filter-operators';
import { formatLabel } from '../format-label';
import {
  DataGridFilterChip,
  DataGridFilterChipProps,
  DataGridFilterChipStylesNames,
} from './DataGridFilterChip';
import { FilterOptions } from './FilterOptions';
import { renderOperatorLabel } from './operator-label';
import { useOperatorFilter } from './use-operator-filter';
import classes from '../DataGrid.module.css';

export interface DataGridTextFilterProps extends Omit<
  DataGridFilterChipProps,
  'value' | 'operator' | 'active' | 'onClear' | 'children'
> {
  /** Id of the column to filter, the column must use `textFilterFn` or `createOperatorFilterFn` with the same `operators` */
  column: string;

  /** Chip label, the column label by default */
  label?: React.ReactNode;

  /** Operators the user can choose from, @default stringOperators */
  operators?: FilterOperator[];

  /** Operator selected before the user picks one, the first operator by default */
  defaultOperator?: string;

  /** Placeholder of the value input, `labels.filterValuePlaceholder` by default */
  placeholder?: string;

  /** Props passed down to the value `TextInput` */
  textInputProps?: Partial<TextInputProps>;
}

export type DataGridTextFilterFactory = Factory<{
  props: DataGridTextFilterProps;
  ref: HTMLDivElement;
  stylesNames: DataGridFilterChipStylesNames;
  compound: true;
}>;

const defaultProps = {
  operators: stringOperators,
} satisfies Partial<DataGridTextFilterProps>;

export const DataGridTextFilter = factory<DataGridTextFilterFactory>((props) => {
  const {
    column,
    label,
    operators,
    defaultOperator,
    placeholder,
    textInputProps,
    clearButtonProps,
    ...others
  } = useProps('DataGridTextFilter', defaultProps, props);

  const ctx = useDataGridContext();
  const { filter, operator, value, active, setValue, setOperator } = useOperatorFilter(
    column,
    operators,
    defaultOperator
  );
  const valuePlaceholder = placeholder ?? ctx.labels.filterValuePlaceholder;

  return (
    <DataGridFilterChip
      label={label ?? filter.label}
      operator={operator && !operator.valueless ? renderOperatorLabel(operator) : undefined}
      value={operator?.valueless ? operator.label : String(value ?? '')}
      active={active}
      onClear={filter.clear}
      clearButtonProps={{
        'aria-label': formatLabel(ctx.labels.clearColumnFilter, { column: filter.label }),
        ...clearButtonProps,
      }}
      {...others}
    >
      <TextInput
        size={ctx.store.controlSize}
        placeholder={valuePlaceholder}
        aria-label={valuePlaceholder}
        data-autofocus
        disabled={operator?.valueless}
        {...textInputProps}
        value={typeof value === 'string' ? value : ''}
        onChange={(event) => {
          textInputProps?.onChange?.(event);
          setValue(event.currentTarget.value);
        }}
      />
      <FilterOptions
        type="radio"
        aria-label={ctx.labels.filterOperator}
        options={operators.map((item) => ({ value: item.value, label: renderOperatorLabel(item) }))}
        selected={operator ? [operator.value] : []}
        onToggle={setOperator}
      />
    </DataGridFilterChip>
  );
});

DataGridTextFilter.classes = classes;
DataGridTextFilter.displayName = '@mantine/data-grid/DataGridTextFilter';
