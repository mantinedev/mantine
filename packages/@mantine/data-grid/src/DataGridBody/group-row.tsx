import { memo } from 'react';
import { Row } from '@tanstack/react-table';
import { useDataGridContext } from '../DataGrid.context';
import type { DataGridFeatures } from '../table-features';
import { getGroupLabelCell, GroupRowCell } from './group-cell';
import { getGroupRowProps, getTableRowHeightStyle, handleRowKeyDown } from './row-interactions';
import { isSameRenderState } from './row-render-state';

interface GroupRowProps {
  /** TanStack row instance */
  row: Row<DataGridFeatures, any>;
  /** Zero-based visual row index */
  rowIndex: number;
  /** Values the row renders, the row re-renders only when one of them changes */
  renderState: unknown[];
}

function GroupRowComponent({ row, rowIndex }: GroupRowProps) {
  const ctx = useDataGridContext();
  const cells = row.getVisibleCells();
  const labelCell = getGroupLabelCell(cells, ctx.withColumnPinning);

  return (
    <tr
      {...getGroupRowProps(ctx, row, rowIndex, labelCell.id !== undefined)}
      onKeyDown={(event) => handleRowKeyDown(event, ctx)}
      {...ctx.getStyles('tr', { style: getTableRowHeightStyle(ctx, row) })}
    >
      {cells.map((cell) => (
        <GroupRowCell key={cell.id} component="td" cell={cell} labelCell={labelCell} />
      ))}
    </tr>
  );
}

export const GroupRow = memo(
  GroupRowComponent,
  (prev, next) => prev.row === next.row && isSameRenderState(prev.renderState, next.renderState)
);
