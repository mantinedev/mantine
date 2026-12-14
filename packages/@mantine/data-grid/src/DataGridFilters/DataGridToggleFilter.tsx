import { factory, Factory, useProps } from '@mantine/core';
import { ChipCheckIcon } from '../icons';
import {
  DataGridFilterChip,
  DataGridFilterChipProps,
  DataGridFilterChipStylesNames,
} from './DataGridFilterChip';
import { useDataGridColumnFilter } from './use-data-grid-column-filter';
import classes from '../DataGrid.module.css';

export interface DataGridToggleFilterProps extends Omit<
  DataGridFilterChipProps,
  'value' | 'operator' | 'active' | 'onClear' | 'children' | 'popoverProps'
> {
  /** Id of the column to filter */
  column: string;

  /** Filter value set while the chip is pressed, @default true */
  value?: unknown;

  /** Chip label, the column label by default */
  label?: React.ReactNode;
}

export type DataGridToggleFilterFactory = Factory<{
  props: DataGridToggleFilterProps;
  ref: HTMLDivElement;
  stylesNames: DataGridFilterChipStylesNames;
  compound: true;
}>;

const defaultProps = {
  value: true,
} satisfies Partial<DataGridToggleFilterProps>;

export const DataGridToggleFilter = factory<DataGridToggleFilterFactory>((props) => {
  const { column, value, label, controlProps, ...others } = useProps(
    'DataGridToggleFilter',
    defaultProps,
    props
  );

  const filter = useDataGridColumnFilter(column);
  const pressed = filter.active && filter.value === value;
  const content = label ?? filter.label;

  return (
    <DataGridFilterChip
      label={pressed ? undefined : content}
      value={pressed ? content : undefined}
      active={pressed}
      leftSection={pressed ? <ChipCheckIcon /> : undefined}
      controlProps={{
        'aria-pressed': pressed,
        ...controlProps,
        onClick: (event) => {
          controlProps?.onClick?.(event);
          filter.setValue(pressed ? undefined : value);
        },
      }}
      {...others}
    />
  );
});

DataGridToggleFilter.classes = classes;
DataGridToggleFilter.displayName = '@mantine/data-grid/DataGridToggleFilter';
