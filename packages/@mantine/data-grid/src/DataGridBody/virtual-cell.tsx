import { Cell } from '@tanstack/react-table';
import { getColumnCellProps } from '../column-cell-props';
import { useDataGridContext } from '../DataGrid.context';
import type { DataGridFeatures } from '../table-features';
import { useBodyCell } from './use-body-cell';

interface VirtualCellProps {
  cell: Cell<DataGridFeatures, any, unknown>;
  cellIndex: number;
  isFirstDataCell: boolean;
  isSelectionEntry: boolean;
}

export function VirtualCell({
  cell,
  cellIndex,
  isFirstDataCell,
  isSelectionEntry,
}: VirtualCellProps) {
  const ctx = useDataGridContext();
  const { style, ...columnProps } = getColumnCellProps(cell.column, ctx.withColumnPinning);
  const bodyCell = useBodyCell<HTMLDivElement>(cell, { isFirstDataCell, isSelectionEntry });

  return (
    <div
      role="gridcell"
      aria-selected={
        ctx.withCellSelection && cell.getCanSelect() ? !!bodyCell.props['data-selected'] : undefined
      }
      aria-colindex={cellIndex + 1}
      {...columnProps}
      ref={bodyCell.ref}
      {...bodyCell.props}
      {...ctx.getStyles('virtualCell', { style: [style, { width: `var(--dg-col-${cellIndex})` }] })}
    >
      {bodyCell.content}
    </div>
  );
}
