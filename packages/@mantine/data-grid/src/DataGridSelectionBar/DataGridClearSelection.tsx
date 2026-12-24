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
import { clearSelectionAnchor } from '../DataGridBody/row-selection';
import { getSelectedCount } from '../get-selected-count';
import classes from '../DataGrid.module.css';

export type DataGridClearSelectionStylesNames = 'clearSelection';

export interface DataGridClearSelectionProps
  extends BoxProps, CompoundStylesApiProps<DataGridClearSelectionFactory>, ElementProps<'button'> {
  /** Button label, `labels.selectionBarClear` by default */
  children?: React.ReactNode;
}

export type DataGridClearSelectionFactory = Factory<{
  props: DataGridClearSelectionProps;
  ref: HTMLButtonElement;
  stylesNames: DataGridClearSelectionStylesNames;
  compound: true;
}>;

export const DataGridClearSelection = factory<DataGridClearSelectionFactory>((props) => {
  const {
    className,
    style,
    classNames,
    styles,
    vars: _vars,
    children,
    onClick,
    ...others
  } = useProps('DataGridClearSelection', null, props);
  const ctx = useDataGridContext();

  if (!getSelectedCount(ctx.store.rowSelection)) {
    return null;
  }

  return (
    <UnstyledButton
      {...ctx.getStyles('clearSelection', { className, classNames, style, styles })}
      {...others}
      onClick={(event) => {
        onClick?.(event);
        ctx.table.resetRowSelection(true);
        clearSelectionAnchor(ctx.table.store);
      }}
    >
      {children ?? ctx.labels.selectionBarClear}
    </UnstyledButton>
  );
});

DataGridClearSelection.classes = classes;
DataGridClearSelection.displayName = '@mantine/data-grid/DataGridClearSelection';
