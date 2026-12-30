import React, { memo, useRef, useState } from 'react';
import { Row } from '@tanstack/react-table';
import { flushSync } from 'react-dom';
import { RowSelectionDescriptionContext, useDataGridContext } from '../DataGrid.context';
import type { DataGridFeatures } from '../table-features';
import { UTILITY_COLUMN_IDS } from '../utility-columns/utility-columns';
import { endRowDrag, getRowDragSource, getRowDragVisibleOrder } from './row-drag-source';
import { getRowProps, getTableRowHeightStyle, handleRowKeyDown } from './row-interactions';
import { isSameRenderState } from './row-render-state';
import { canReorderRows, getVisibleOrder, reorderVisibleRows, RowDropEdge } from './row-reorder';
import { useRowSelectionDescriptionId } from './row-selection';
import { TableCell } from './table-cell';

interface TableRowProps {
  /** TanStack row instance */
  row: Row<DataGridFeatures, any>;
  /** Zero-based visual row index */
  rowIndex: number;
  /** Id of the cell that is the keyboard entry point of the cell selection grid, if any */
  selectionEntryId: string | undefined;
  /** Values the row renders, the row re-renders only when one of them changes */
  renderState: unknown[];
}

function getDropEdge(event: React.DragEvent<HTMLElement>): RowDropEdge {
  const rect = event.currentTarget.getBoundingClientRect();
  return event.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
}

function TableRowComponent({ row, rowIndex, selectionEntryId }: TableRowProps) {
  const ctx = useDataGridContext();
  const rowPinned = ctx.withRowPinning ? row.getIsPinned() : false;
  const heightStyle = getTableRowHeightStyle(ctx, row);

  const [dropEdge, setDropEdge] = useState<RowDropEdge | null>(null);
  const dragDepthRef = useRef(0);
  const canMove = ctx.withRowReorder && !rowPinned && !!ctx.onRowOrderChange;

  const handleReorderKey = (event: React.KeyboardEvent<HTMLTableRowElement>) => {
    const onRowOrderChange = ctx.onRowOrderChange;
    const target = event.target;
    const tr = event.currentTarget;
    const cell =
      target instanceof HTMLTableCellElement && target.parentElement === tr ? target : null;
    if (
      !onRowOrderChange ||
      (!cell && target !== tr) ||
      !event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')
    ) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    const order = getVisibleOrder(ctx.table, ctx.withRowPinning);
    const down = event.key === 'ArrowDown';
    const index = order.indexOf(row.id);
    const neighbor = order[index + (down ? 1 : -1)];
    if (index < 0 || neighbor === undefined) {
      return;
    }

    const data = reorderVisibleRows(ctx.table, row.id, neighbor, down ? 'after' : 'before', order);
    if (data) {
      const section = tr.parentElement as HTMLTableSectionElement;
      const originalColumnId = cell?.dataset.columnId;
      flushSync(() => onRowOrderChange(data));
      const id =
        ctx.table.getCoreRowModel().rows.find((r) => r.original === row.original)?.id ?? row.id;
      const moved = Array.from(section.rows).find((r) => r.dataset.rowId === id);
      const movedCell =
        moved && originalColumnId !== undefined
          ? (Array.from(moved.cells).find((td) => td.dataset.columnId === originalColumnId) ??
            moved.querySelector<HTMLTableCellElement>(':scope > td[tabindex]'))
          : undefined;
      (movedCell ?? moved)?.focus();
      const columnId = movedCell?.dataset.columnId;
      if (ctx.withCellSelection && movedCell && columnId !== undefined) {
        requestAnimationFrame(() => {
          if (movedCell.ownerDocument.activeElement === movedCell) {
            ctx.table.setFocusedCell(id, columnId);
          }
        });
      }
    }
  };

  const getDragVisibleOrder = () =>
    getRowDragVisibleOrder(ctx.table.store, ctx.table.getRowModel().rows, () =>
      getVisibleOrder(ctx.table, ctx.withRowPinning)
    );

  const handleDragOver = (event: React.DragEvent<HTMLTableRowElement>) => {
    const sourceRowId = getRowDragSource(ctx.table.store, event.dataTransfer);
    if (sourceRowId === null) {
      return;
    }

    const edge = getDropEdge(event);
    if (!canReorderRows(getDragVisibleOrder(), sourceRowId, row.id, edge)) {
      if (dropEdge !== null) {
        setDropEdge(null);
      }
      return;
    }

    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if (edge !== dropEdge) {
      setDropEdge(edge);
    }
  };

  const handleDragEnter = () => {
    dragDepthRef.current += 1;
  };

  const handleDragLeave = () => {
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setDropEdge(null);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLTableRowElement>) => {
    dragDepthRef.current = 0;
    setDropEdge(null);
    const sourceRowId = getRowDragSource(ctx.table.store, event.dataTransfer);
    if (sourceRowId === null) {
      return;
    }

    event.preventDefault();
    const visibleOrder = getDragVisibleOrder();
    endRowDrag();
    if (!ctx.onRowOrderChange) {
      return;
    }

    const reordered = reorderVisibleRows(
      ctx.table,
      sourceRowId,
      row.id,
      getDropEdge(event),
      visibleOrder
    );
    if (reordered) {
      ctx.onRowOrderChange(reordered);
    }
  };

  const reorderShortcuts = canMove ? 'Alt+ArrowUp Alt+ArrowDown' : undefined;
  const rowProps = getRowProps(ctx, row, rowIndex, 'tr', {
    onKeyDown: (event) => handleRowKeyDown(event, ctx),
    onKeyDownCapture: canMove ? handleReorderKey : undefined,
    'aria-keyshortcuts': reorderShortcuts,
    'data-pinned': rowPinned || undefined,
    'data-drop-edge': (ctx.withRowReorder && dropEdge) || undefined,
    onDragEnter: ctx.withRowReorder ? handleDragEnter : undefined,
    onDragOver: ctx.withRowReorder ? handleDragOver : undefined,
    onDragLeave: ctx.withRowReorder ? handleDragLeave : undefined,
    onDrop: ctx.withRowReorder ? handleDrop : undefined,
    style: heightStyle,
  });
  const hasReorderHandler =
    canMove &&
    (rowProps.onKeyDownCapture === handleReorderKey ||
      !('onKeyDownCapture' in ctx.getStyles('tr')));
  const visibleCells = row.getVisibleCells();
  const cells: React.ReactNode[] = [];
  const firstDataCellIndex = visibleCells.findIndex((cell) => !cell.column.columnDef.meta?.utility);
  const descriptionId = useRowSelectionDescriptionId(ctx, visibleCells[firstDataCellIndex], 'td');

  for (let i = 0; i < visibleCells.length; i++) {
    const cell = visibleCells[i];

    const colSpan = cell.getColSpan();
    const rowSpan = cell.getRowSpan();
    if (colSpan === 0 || rowSpan === 0) {
      continue;
    }

    cells.push(
      <TableCell
        key={cell.id}
        cell={cell}
        colSpan={colSpan > 1 ? colSpan : undefined}
        rowSpan={rowSpan > 1 ? rowSpan : undefined}
        isFirstDataCell={i === firstDataCellIndex}
        isSelectionEntry={cell.id === selectionEntryId}
        reorderShortcuts={
          hasReorderHandler &&
          cell.column.id === UTILITY_COLUMN_IDS.reorder &&
          cell.column.columnDef.meta?.utility === 'reorder'
            ? reorderShortcuts
            : undefined
        }
      />
    );
  }

  return (
    <tr {...rowProps}>
      <RowSelectionDescriptionContext value={descriptionId}>{cells}</RowSelectionDescriptionContext>
    </tr>
  );
}

export const TableRow = memo(
  TableRowComponent,
  (prev, next) => prev.row === next.row && isSameRenderState(prev.renderState, next.renderState)
);
