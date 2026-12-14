import {
  Box,
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  useProps,
} from '@mantine/core';
import { useDataGridContext } from '../DataGrid.context';
import { formatLabel } from '../format-label';
import classes from '../DataGrid.module.css';

export type DataGridRowCountStylesNames = 'rowCount';

export interface DataGridRowCountProps
  extends BoxProps, CompoundStylesApiProps<DataGridRowCountFactory>, ElementProps<'span'> {}

export type DataGridRowCountFactory = Factory<{
  props: DataGridRowCountProps;
  ref: HTMLSpanElement;
  stylesNames: DataGridRowCountStylesNames;
  compound: true;
}>;

export const DataGridRowCount = factory<DataGridRowCountFactory>((props) => {
  const { className, style, classNames, styles, ...others } = useProps(
    'DataGridRowCount',
    null,
    props
  );

  const ctx = useDataGridContext();
  const { total, filtered, loaded } = ctx.store.getRowCounts();
  const count = total ?? `${loaded}+`;

  return (
    <Box
      component="span"
      {...ctx.getStyles('rowCount', { className, classNames, style, styles })}
      {...others}
    >
      {filtered !== null && filtered !== total
        ? formatLabel(ctx.labels.rowCountFiltered, { filtered, count })
        : formatLabel(count === 1 ? ctx.labels.rowCountOne : ctx.labels.rowCount, { count })}
    </Box>
  );
});

DataGridRowCount.classes = classes;
DataGridRowCount.displayName = '@mantine/data-grid/DataGridRowCount';
