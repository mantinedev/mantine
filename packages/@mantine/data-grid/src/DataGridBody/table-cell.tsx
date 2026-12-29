import { Cell } from '@tanstack/react-table';
import { getColumnCellProps } from '../column-cell-props';
import { useDataGridContext } from '../DataGrid.context';
import type { DataGridFeatures } from '../table-features';
import { useBodyCell } from './use-body-cell';

interface TableCellProps {
  /** TanStack cell instance */
  cell: Cell<DataGridFeatures, any, unknown>;
  /** Whether this is the first visible non-utility cell in the row */
  isFirstDataCell: boolean;
  /** Number of columns this cell should span */
  colSpan?: number;
  /** Number of rows this cell should span */
  rowSpan?: number;
  /** Whether this cell is the keyboard entry point of the cell selection grid while no cell is focused */
  isSelectionEntry: boolean;
  /** Row movement shortcuts for the reorder grip */
  reorderShortcuts?: string;
}

export function TableCell({
  cell,
  isFirstDataCell,
  colSpan,
  rowSpan,
  isSelectionEntry,
  reorderShortcuts,
}: TableCellProps) {
  const ctx = useDataGridContext();
  const { style, ...columnProps } = getColumnCellProps(cell.column, ctx.withColumnPinning);
  const bodyCell = useBodyCell<HTMLTableCellElement>(cell, { isFirstDataCell, isSelectionEntry });
  const styles = ctx.getStyles('td', { style });
  const isReorderCell =
    reorderShortcuts && ctx.withCellSelection && cell.getCanSelect() && !('role' in styles);
  const labelReorderCell =
    isReorderCell &&
    !('aria-labelledby' in styles) &&
    !('aria-label' in styles) &&
    !('title' in styles);

  return (
    <td
      colSpan={colSpan}
      rowSpan={rowSpan}
      {...columnProps}
      ref={bodyCell.ref}
      {...bodyCell.props}
      aria-label={labelReorderCell ? ctx.labels.dragToReorder : undefined}
      aria-keyshortcuts={isReorderCell ? reorderShortcuts : undefined}
      {...styles}
    >
      {bodyCell.content}
    </td>
  );
}
