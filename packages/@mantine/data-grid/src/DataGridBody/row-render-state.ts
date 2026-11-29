import { Row } from '@tanstack/react-table';
import type { DataGridContextValue } from '../DataGrid.context';
import type { DataGridFeatures } from '../table-features';
import { getRenderedRowSpan, type PanelRowSpans } from './panel-row-spans';
import { hasExpandedPanel } from './row-interactions';
import { getTreeGuides } from './tree-cell';

type GridRow = Row<DataGridFeatures, any>;

const cellSelectionRowIdSets = new WeakMap<string[], Set<string>>();

function isRowInCellSelection(ctx: DataGridContextValue, row: GridRow) {
  const ranges = ctx.table.store.state.cellSelection;
  if (ranges[ranges.length - 1]?.anchorRowId === row.id) {
    return true;
  }
  const rowIds = ctx.table.getCellSelectionRowIds();
  let rowIdSet = cellSelectionRowIdSets.get(rowIds);
  if (!rowIdSet) {
    rowIdSet = new Set(rowIds);
    cellSelectionRowIdSets.set(rowIds, rowIdSet);
  }
  return rowIdSet.has(row.id);
}

interface RowRenderStateInput {
  /** Zero-based visual row index */
  rowIndex: number;
  /** Whether the row is the keyboard tab stop of the body */
  tabStop: boolean;
  /** Id of the cell selection entry cell when it belongs to this row */
  selectionEntryId: string | undefined;
  /** Whether a visible column spans cells, so the row's covered cells depend on its neighbours */
  withCellSpanning: boolean;
  /** Row spans split by expanded detail panels */
  panelRowSpans?: PanelRowSpans;
}

/**
 * Everything a memoized body row renders. The row re-renders only when one of these values
 * changes; changes that affect every row are folded into `ctx.rowsRenderKey`.
 */
export function getRowRenderState(
  ctx: DataGridContextValue,
  row: GridRow,
  { rowIndex, tabStop, selectionEntryId, withCellSpanning, panelRowSpans }: RowRenderStateInput
): unknown[] {
  const cells = row.getVisibleCells();
  const grouped = row.getIsGrouped();
  const cellSelection = ctx.withCellSelection ? ctx.table.store.state.cellSelection : undefined;
  const withCellSelectionRanges = (cellSelection?.length ?? 0) > 0;
  const editing = ctx.withEditing && row.getIsEditing();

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
    hasExpandedPanel(ctx, row) ? ctx.renderExpandedRow : null,
    ctx.withRowPinning ? row.getIsPinned() : false,
    editing,
    editing ? ctx.store.editing : null,
    ctx.getRowNumber(row),
    tabStop,
    withCellSelectionRanges ? rowIndex : -1,
    withCellSelectionRanges && isRowInCellSelection(ctx, row) ? cellSelection : null,
    selectionEntryId,
    ctx.withTreeData && ctx.withTreeLines ? getTreeGuides(row, ctx.table.getRowModel()).join() : '',
    ...(withCellSpanning
      ? cells.map((cell) => `${getRenderedRowSpan(cell, panelRowSpans)}:${cell.getColSpan()}`)
      : []),
    ...(grouped ? cells.map((cell) => (cell.getIsAggregated() ? cell.getValue() : null)) : []),
  ];
}

export function isSameRenderState(a: unknown[], b: unknown[]) {
  return a.length === b.length && a.every((value, index) => Object.is(value, b[index]));
}
