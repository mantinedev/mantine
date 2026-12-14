import {
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  UnstyledButton,
  useProps,
} from '@mantine/core';
import { useDataGridContext } from '../DataGrid.context';
import classes from '../DataGrid.module.css';

export type DataGridClearFiltersStylesNames = 'clearFilters';

export interface DataGridClearFiltersProps
  extends BoxProps, CompoundStylesApiProps<DataGridClearFiltersFactory>, ElementProps<'button'> {
  /** Button label, `labels.clearFilters` by default */
  children?: React.ReactNode;
}

export type DataGridClearFiltersFactory = Factory<{
  props: DataGridClearFiltersProps;
  ref: HTMLButtonElement;
  stylesNames: DataGridClearFiltersStylesNames;
  compound: true;
}>;

export const DataGridClearFilters = factory<DataGridClearFiltersFactory>((props) => {
  const {
    className,
    style,
    classNames,
    styles,
    vars: _vars,
    children,
    onClick,
    ...others
  } = useProps('DataGridClearFilters', null, props);

  const ctx = useDataGridContext();

  if (ctx.store.columnFilters.length === 0) {
    return null;
  }

  return (
    <UnstyledButton
      {...ctx.getStyles('clearFilters', { className, classNames, style, styles })}
      {...others}
      onClick={(event) => {
        onClick?.(event);
        ctx.store.setColumnFilters([]);
      }}
    >
      {children ?? ctx.labels.clearFilters}
    </UnstyledButton>
  );
});

DataGridClearFilters.classes = classes;
DataGridClearFilters.displayName = '@mantine/data-grid/DataGridClearFilters';
