import React, { useEffect, useRef } from 'react';
import { Cell, Row } from '@tanstack/react-table';
import { useDirection } from '@mantine/core';
import { useDataGridContext, DataGridContextValue } from '../DataGrid.context';
import { GRID_ELEMENT_SELECTOR } from '../hooks/grid-dom';
import type { DataGridFeatures } from '../table-features';
import { moveCellSelection } from './move-cell-selection';

const DIRECTIONS = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
} as const;

interface CellSelectionProps {
  'data-selected': true | undefined;
  'data-focused': true | undefined;
  'data-edge-top': true | undefined;
  'data-edge-bottom': true | undefined;
  'data-edge-left': true | undefined;
  'data-edge-right': true | undefined;
  tabIndex: number | undefined;
  onMouseDown: ((event: React.MouseEvent) => void) | undefined;
  onMouseEnter: ((event: unknown) => void) | undefined;
  onKeyDown: ((event: React.KeyboardEvent) => void) | undefined;
  onFocus: ((event: React.FocusEvent) => void) | undefined;
}

type GridRow = Row<DataGridFeatures, any>;
type GridCell = Cell<DataGridFeatures, any, unknown>;

export function getCellSelectionEntryId(
  ctx: DataGridContextValue,
  renderedRows: GridRow[],
  entryStartIndex: number,
  isCellRendered: (cell: GridCell) => boolean
) {
  if (!ctx.withCellSelection) {
    return undefined;
  }

  const getEntryCells = (row: GridRow) =>
    ctx.withGrouping && row.getIsGrouped()
      ? []
      : row.getVisibleCells().filter((cell) => cell.getCanSelect() && isCellRendered(cell));

  const focused = ctx.table.getFocusedCell();
  if (
    focused &&
    renderedRows.some(
      (row) =>
        row.id === focused.row.id &&
        getEntryCells(row).some((cell) => cell.column.id === focused.column.id)
    )
  ) {
    return undefined;
  }

  for (let i = Math.max(0, entryStartIndex); i < renderedRows.length; i++) {
    const entryCell = getEntryCells(renderedRows[i])[0];
    if (entryCell) {
      return entryCell.id;
    }
  }

  return undefined;
}

export function useCellSelection<T extends HTMLElement>(
  cell: Cell<DataGridFeatures, any, unknown>,
  isEntry: boolean
) {
  const ctx = useDataGridContext();
  const { dir } = useDirection();
  const enabled = ctx.withCellSelection;
  const ref = useRef<T>(null);
  const selectable = enabled && cell.getCanSelect();
  const isSelected = enabled && cell.getIsSelected();
  const isFocused = selectable && cell.getIsFocused();
  const edges = enabled ? cell.getSelectionEdges() : undefined;

  useEffect(() => {
    const element = ref.current;
    if (!isFocused || !element) {
      return;
    }
    const active = (element.getRootNode() as Document | ShadowRoot).activeElement;
    const doc = element.ownerDocument;
    if (
      !doc.activeElement ||
      doc.activeElement === doc.body ||
      (active !== element &&
        active?.matches('td[data-column-id], [role="gridcell"]') &&
        active.closest(GRID_ELEMENT_SELECTOR) === element.closest(GRID_ELEMENT_SELECTOR))
    ) {
      element.focus();
    }
  }, [isFocused]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    const direction = DIRECTIONS[event.key as keyof typeof DIRECTIONS];
    if (!direction || event.target !== event.currentTarget || event.defaultPrevented) {
      return;
    }

    event.preventDefault();
    const logicalDirection =
      dir === 'rtl' && direction === 'left'
        ? 'right'
        : dir === 'rtl' && direction === 'right'
          ? 'left'
          : direction;
    const origin =
      ctx.editingMode === 'cell' &&
      !ctx.table.store.state.cellSelection.length &&
      cell.getCanEdit() &&
      event.currentTarget ===
        (event.currentTarget.getRootNode() as Document | ShadowRoot).activeElement
        ? cell
        : undefined;
    moveCellSelection(ctx, logicalDirection, event.shiftKey, origin);
  };

  const onFocus = (event: React.FocusEvent) => {
    if (event.target !== event.currentTarget) {
      return;
    }

    const ranges = ctx.table.store.state.cellSelection;
    const active = ranges?.[ranges.length - 1];
    if (
      active &&
      ((active.focusRowId === cell.row.id && active.focusColumnId === cell.column.id) ||
        (active.anchorRowId === cell.row.id && active.anchorColumnId === cell.column.id))
    ) {
      return;
    }

    ctx.table.setFocusedCell(cell.row.id, cell.column.id);
  };

  const props: CellSelectionProps = {
    'data-selected': isSelected || undefined,
    'data-focused': isFocused || undefined,
    'data-edge-top': edges?.top || undefined,
    'data-edge-bottom': edges?.bottom || undefined,
    'data-edge-left': edges?.left || undefined,
    'data-edge-right': edges?.right || undefined,
    tabIndex: enabled ? (selectable && (isEntry || isFocused) ? 0 : -1) : undefined,
    onMouseDown: selectable
      ? (event) => {
          const control =
            event.target instanceof Element &&
            event.target.closest(
              'button, input, select, textarea, a[href], [contenteditable], [tabindex]'
            );
          if (!control || control === event.currentTarget) {
            cell.getSelectionStartHandler(event.currentTarget.ownerDocument)(event);
          }
        }
      : undefined,
    onMouseEnter: selectable ? cell.getSelectionExtendHandler() : undefined,
    onKeyDown: selectable ? onKeyDown : undefined,
    onFocus: enabled && isEntry ? onFocus : undefined,
  };

  return { ref: enabled ? ref : undefined, props };
}
