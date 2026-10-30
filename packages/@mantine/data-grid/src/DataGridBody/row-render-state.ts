import { Row } from '@tanstack/react-table';
import type { DataGridContextValue } from '../DataGrid.context';
import type { DataGridFeatures } from '../table-features';
import { hasExpandedPanel } from './row-interactions';
import { getTreeGuides } from './tree-cell';

type GridRow = Row<DataGridFeatures, any>;

interface RowRenderStateInput {
  /** Zero-based visual row index */
  rowIndex: number;
  /** Whether the row is the keyboard tab stop of the body */
  tabStop: boolean;
  /** Id of the cell selection entry cell when it belongs to this row */
  selectionEntryId: string | undefined;
  /** Whether a visible column spans cells, so the row's covered cells depend on its neighbours */
  withCellSpanning: boolean;
}

/**
 * Everything a memoized body row renders. The row re-renders only when one of these values
 * changes; changes that affect every row are folded into `ctx.rowsRenderKey`.
 */
export function getRowRenderState(
  ctx: DataGridContextValue,
  row: GridRow,
  { rowIndex, tabStop, selectionEntryId, withCellSpanning }: RowRenderStateInput
): unknown[] {
  const cells = row.getVisibleCells();
  const grouped = row.getIsGrouped();
  const withCellSelectionRanges =
    ctx.withCellSelection && (ctx.table.store.state.cellSelection?.length ?? 0) > 0;

  return [
    ctx.rowsRenderKey,
    row.original,
    row.subRows,
    cells,
    row.getIsSelected(),
    row.getIsSomeSelected(),
    row.getIsAllSubRowsSelected(),
    row.getCanSelect(),
    row.getCanExpand(),
    row.getCanExpand() && row.getIsExpanded(),
    hasExpandedPanel(ctx, row),
    ctx.withRowPinning ? row.getIsPinned() : false,
    ctx.withEditing ? row.getIsEditing() : false,
    ctx.withEditing ? row.getIsSaving() : false,
    ctx.getRowNumber(row),
    tabStop,
    withCellSelectionRanges ? rowIndex : -1,
    selectionEntryId,
    ctx.withTreeData && ctx.withTreeLines ? getTreeGuides(row, ctx.table.getRowModel()).join() : '',
    ...(withCellSpanning
      ? cells.map((cell) => (cell.getIsCovered() ? 0 : `${cell.getRowSpan()}:${cell.getColSpan()}`))
      : []),
    ...(grouped ? cells.map((cell) => (cell.getIsAggregated() ? cell.getValue() : null)) : []),
  ];
}

export function isSameRenderState(a: unknown[], b: unknown[]) {
  return a.length === b.length && a.every((value, index) => Object.is(value, b[index]));
}
