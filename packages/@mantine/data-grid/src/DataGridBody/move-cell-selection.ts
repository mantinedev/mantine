import type { DataGridContextValue } from '../DataGrid.context';
import type { DataGridCell, DataGridRow } from '../DataGrid.types';
import { flattenRowSections } from './row-sections';

type Direction = 'up' | 'down' | 'left' | 'right';

function getAnchor(
  rows: DataGridRow<any>[],
  rowIndex: number,
  columnIndex: number,
  withSpans: boolean
) {
  const cells = rows[rowIndex]?.getVisibleCells();
  if (!cells?.[columnIndex]) {
    return undefined;
  }
  let row = rowIndex;
  let column = columnIndex;
  let cell = cells[column];
  if (withSpans) {
    while (column > 0 && cell.getColSpan() === 0) {
      cell = cells[--column];
    }
    while (row > 0 && cell.getRowSpan() === 0) {
      cell = rows[--row].getVisibleCells()[column];
    }
  }
  return { cell, row, column };
}

export function moveCellSelection(
  ctx: DataGridContextValue,
  direction: Direction,
  extend: boolean,
  origin?: DataGridCell<any>
) {
  const { table, rowSections } = ctx;
  const active = table.store.state.cellSelection.at(-1);
  const moveNative = () => {
    if (extend) {
      table.extendCellSelection(direction);
    } else {
      table.moveCellSelection(direction);
    }
  };
  const rowId = extend ? active?.focusRowId : (active?.anchorRowId ?? origin?.row.id);
  const columnId = extend ? active?.focusColumnId : (active?.anchorColumnId ?? origin?.column.id);
  if (rowId === undefined || columnId === undefined) {
    moveNative();
    return;
  }

  const vertical = direction === 'up' || direction === 'down';
  const row =
    table.getPrePaginatedRowModel().rowsById[rowId] ?? table.getCoreRowModel().rowsById[rowId];
  const pinned = ctx.withRowPinning && row?.getIsPinned();
  const visualOrder = vertical
    ? rowSections.top.length > 0 ||
      rowSections.bottom.length > 0 ||
      table.store.state.grouping.length > 0
    : !!pinned;
  if (active && !visualOrder && typeof table.options.enableCellSelection !== 'function') {
    moveNative();
    return;
  }

  const rows = vertical ? flattenRowSections(rowSections) : rowSections[pinned || 'center'];
  const displayIndex = row ? row.getDisplayIndex() - (rows[0]?.getDisplayIndex() ?? 0) : -1;
  const rowIndex =
    rows[displayIndex]?.id === rowId ? displayIndex : rows.findIndex((r) => r.id === rowId);
  const columnIndex = table.getCellSelectionColumnIndexes()[columnId];
  const withSpans = !ctx.withColumnVirtualization && !ctx.withRowVirtualization;
  let target = getAnchor(rows, rowIndex, columnIndex, withSpans);
  let skipped = false;
  while (target) {
    const { cell, row: r, column: c } = target;
    const nextRow = direction === 'down' ? r + (withSpans ? cell.getRowSpan() : 1) : r - 1;
    const nextColumn = direction === 'right' ? c + (withSpans ? cell.getColSpan() : 1) : c - 1;
    target = getAnchor(
      rows,
      vertical ? nextRow : rowIndex,
      vertical ? columnIndex : nextColumn,
      withSpans
    );
    if (target && !target.cell.row.getIsGrouped() && target.cell.getCanSelect()) {
      if (active && !visualOrder && !skipped) {
        moveNative();
      } else if (extend) {
        const endpoint = { focusRowId: target.cell.row.id, focusColumnId: target.cell.column.id };
        table.setCellSelection((ranges) =>
          ranges.map((range, i) => (i === ranges.length - 1 ? { ...range, ...endpoint } : range))
        );
      } else {
        table.setFocusedCell(target.cell.row.id, target.cell.column.id);
      }
      return;
    }
    skipped = true;
  }
}
