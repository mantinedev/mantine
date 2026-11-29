import type { DataGridContextValue } from '../DataGrid.context';
import type { DataGridCell, DataGridRow } from '../DataGrid.types';
import { flattenRowSections } from './row-sections';

type Direction = 'up' | 'down' | 'left' | 'right';

function getSpanAnchor(rows: DataGridRow<any>[], rowIndex: number, cell: DataGridCell<any>) {
  const cells = rows[rowIndex].getVisibleCells();
  let column = cells.indexOf(cell);
  while (column > 0 && cells[column].getColSpan() === 0) {
    column -= 1;
  }
  let row = rowIndex;
  let anchor = cells[column];
  while (row > 0 && anchor.getRowSpan() === 0) {
    row -= 1;
    anchor = rows[row].getVisibleCellsByColumnId()[anchor.column.id];
  }
  return anchor;
}

export function moveCellSelection(
  ctx: DataGridContextValue,
  direction: Direction,
  extend: boolean
) {
  const { table, rowSections } = ctx;
  const active = table.store.state.cellSelection.at(-1);
  const useVisualRows =
    rowSections.top.length > 0 ||
    rowSections.bottom.length > 0 ||
    table.store.state.grouping.length > 0;

  if (!active || !useVisualRows || direction === 'left' || direction === 'right') {
    if (extend) {
      table.extendCellSelection(direction);
    } else {
      table.moveCellSelection(direction);
    }
    return;
  }

  const rows = flattenRowSections(rowSections);
  const rowId = extend ? active.focusRowId : active.anchorRowId;
  const columnId = extend ? active.focusColumnId : active.anchorColumnId;
  const index = rows.findIndex((row) => row.id === rowId);
  const current = rows[index]?.getVisibleCellsByColumnId()[columnId];
  if (!current) {
    return;
  }

  const withSpans = !ctx.withColumnVirtualization && !ctx.withRowVirtualization;
  const step = direction === 'up' ? -1 : 1;
  let next = index + (step === 1 && withSpans ? Math.max(current.getRowSpan(), 1) : step);
  while (rows[next]) {
    const cell = rows[next].getVisibleCellsByColumnId()[columnId];
    if (!rows[next].getIsGrouped() && cell?.getCanSelect()) {
      const target = withSpans && cell.getIsCovered() ? getSpanAnchor(rows, next, cell) : cell;
      if (target.getCanSelect()) {
        if (extend) {
          const endpoint = { focusRowId: target.row.id, focusColumnId: target.column.id };
          table.setCellSelection((ranges) =>
            ranges.map((range, i) => (i === ranges.length - 1 ? { ...range, ...endpoint } : range))
          );
        } else {
          table.setFocusedCell(target.row.id, target.column.id);
        }
        return;
      }
    }
    next += step;
  }
}
