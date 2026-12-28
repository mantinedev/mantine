import React from 'react';
import { Row } from '@tanstack/react-table';
import type { DataGridContextValue } from '../DataGrid.context';
import { GRID_ELEMENT_SELECTOR } from '../hooks/grid-dom';
import type { DataGridFeatures } from '../table-features';
import { mergeRowProps, RowElementProps } from './merge-row-props';
import {
  handleRowSelectionClick,
  isModifiedSelectionClick,
  toggleRowSelection,
} from './row-selection';

type GridRow = Row<DataGridFeatures, any>;

function canSelectOnClick(ctx: DataGridContextValue, row: GridRow) {
  return ctx.selectOnRowClick && ctx.withRowSelection && row.getCanSelect();
}

function isRowStriped(ctx: DataGridContextValue, row: GridRow) {
  if (!ctx.striped) {
    return false;
  }

  const index = ctx.getRowNumber(row);
  return index !== undefined && index % 2 === (ctx.striped === 'odd' ? 1 : 0);
}

export function hasExpandedPanel(ctx: DataGridContextValue, row: GridRow) {
  return Boolean(
    ctx.withRowExpansion &&
    !ctx.withTreeData &&
    ctx.renderExpandedRow &&
    !row.getIsGrouped() &&
    row.getIsExpanded()
  );
}

export function getTableRowHeightStyle(
  ctx: DataGridContextValue,
  row: GridRow
): React.CSSProperties | undefined {
  const rowHeight = ctx.getRowHeight?.(row);
  return typeof rowHeight === 'number' ? { height: `${rowHeight}px` } : undefined;
}

export function hasRowClickBehavior(ctx: DataGridContextValue) {
  return Boolean(ctx.onRowClick || ctx.expandOnRowClick || ctx.selectOnRowClick);
}

const ROW_CONTROL_SELECTOR = [
  'a, button, input, select, textarea, label, summary, video[controls], audio[controls]',
  '[contenteditable]:not([contenteditable="false"]), [tabindex]:not([data-column-id]), [data-pills]',
  '[role="button"], [role="link"], [role="checkbox"], [role="radio"], [role="switch"]',
  '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], [role="tab"]',
  '[role="combobox"], [role="listbox"], [role="option"], [role="textbox"], [role="searchbox"]',
  '[role="slider"], [role="spinbutton"]',
].join(', ');

function hasRowTextSelection(element: Element) {
  const selection = element.ownerDocument.getSelection();
  if (!selection || selection.isCollapsed) {
    return false;
  }

  for (let i = 0; i < selection.rangeCount; i++) {
    if (selection.getRangeAt(i).intersectsNode(element)) {
      return true;
    }
  }

  return false;
}

function isRowClick(ctx: DataGridContextValue, row: GridRow, event: React.MouseEvent) {
  const { currentTarget } = event;
  const target = event.target as Node;
  if (!currentTarget.contains(target)) {
    return false;
  }

  const element =
    target.nodeType === Node.ELEMENT_NODE ? (target as Element) : target.parentElement;
  const control = element?.closest(ROW_CONTROL_SELECTOR);
  if (control && control !== currentTarget && currentTarget.contains(control)) {
    return false;
  }

  return (
    !hasRowTextSelection(currentTarget) ||
    (canSelectOnClick(ctx, row) && isModifiedSelectionClick(row, event))
  );
}

export function handleRowClick(ctx: DataGridContextValue, row: GridRow, event: React.MouseEvent) {
  if (ctx.filterRowClicks && !isRowClick(ctx, row, event)) {
    return;
  }

  ctx.onRowClick?.(row, event);

  if (ctx.expandOnRowClick && ctx.withRowExpansion && row.getCanExpand()) {
    row.toggleExpanded();
  }

  if (canSelectOnClick(ctx, row)) {
    handleRowSelectionClick(ctx, row, event);
  }
}

function getRowTabIndex(ctx: DataGridContextValue, tabStop: boolean) {
  return ctx.withCellSelection ? undefined : tabStop ? 0 : -1;
}

export function getRowProps(
  ctx: DataGridContextValue,
  row: GridRow,
  rowIndex: number,
  selector: 'tr' | 'virtualRow' | 'listItem',
  elementProps: RowElementProps,
  tabStop = rowIndex === 0
) {
  const isEditing = ctx.withEditing && row.getIsEditing();
  const isSaving = isEditing && row.getIsSaving();
  const expanded = hasExpandedPanel(ctx, row);
  const custom = ctx.getRowProps?.(row);

  return mergeRowProps(
    {
      role: elementProps.role,
      tabIndex: getRowTabIndex(ctx, tabStop),
      'data-row-index': rowIndex,
      'data-row-id': row.id,
      'data-selected': row.getIsSelected() || undefined,
      'data-striped': isRowStriped(ctx, row) || undefined,
      'data-expanded': expanded || undefined,
      'data-tree-row': ctx.withTreeData || undefined,
      'data-depth': ctx.withTreeData ? row.depth : undefined,
      'data-leaf': (ctx.withTreeData && !row.getCanExpand()) || undefined,
      'data-editing': isEditing || undefined,
      'data-saving': isSaving || undefined,
      'aria-busy': isSaving || undefined,
      onClick: hasRowClickBehavior(ctx)
        ? (event: React.MouseEvent) => handleRowClick(ctx, row, event)
        : undefined,
      onDoubleClick: ctx.onRowDoubleClick
        ? (event: React.MouseEvent) => ctx.onRowDoubleClick!(row, event)
        : undefined,
      ...elementProps,
      ...ctx.getStyles(selector, {
        className: custom?.className,
        style: custom?.style ? { ...custom.style, ...elementProps.style } : elementProps.style,
      }),
    },
    custom,
    selector === 'listItem' && expanded
  );
}

export function getGroupRowProps(
  ctx: DataGridContextValue,
  row: GridRow,
  rowIndex: number,
  labelCellRendered = false,
  tabStop = rowIndex === 0
) {
  return {
    tabIndex: getRowTabIndex(ctx, tabStop),
    'data-group-row': true,
    'data-row-index': rowIndex,
    'data-row-id': row.id,
    'aria-expanded': ctx.withCellSelection && labelCellRendered ? undefined : row.getIsExpanded(),
    onClick: () => row.toggleExpanded(),
  };
}

const ROW_SCOPE_SELECTOR = `${GRID_ELEMENT_SELECTOR}, [data-list-view-scope]`;

interface RowKeyboardScope {
  /** Selector of the navigable rows */
  rowSelector: string;

  /** Selector of the wrapper elements between the scope element and its rows */
  containerSelector: string;
}

const TABLE_ROW_SCOPE: RowKeyboardScope = {
  rowSelector: 'tr[data-row-id]',
  containerSelector: 'tbody',
};

const VIRTUAL_ROW_SCOPE: RowKeyboardScope = {
  rowSelector: '[role="row"][data-row-id]',
  containerSelector: 'div:not([role])',
};

const LIST_ROW_SCOPE: RowKeyboardScope = {
  rowSelector: '[data-row-id]',
  containerSelector: '[data-list-pinned]',
};

function getRowKeyboardScope(scopeElement: HTMLElement) {
  if (scopeElement.tagName === 'TABLE') {
    return TABLE_ROW_SCOPE;
  }

  return scopeElement.hasAttribute('data-list-view-scope') ? LIST_ROW_SCOPE : VIRTUAL_ROW_SCOPE;
}

function collectScopeRows(parent: Element, scope: RowKeyboardScope, rows: HTMLElement[]) {
  for (const child of Array.from(parent.children)) {
    if (child.matches(scope.rowSelector)) {
      rows.push(child as HTMLElement);
    } else if (child.matches(scope.containerSelector)) {
      collectScopeRows(child, scope, rows);
    }
  }
  return rows;
}

export function handleRowKeyDown(
  event: React.KeyboardEvent<HTMLElement>,
  ctx: DataGridContextValue
) {
  const target = event.target as HTMLElement;
  const rowId = target.getAttribute('data-row-id');
  if (rowId === null) {
    return;
  }

  const scopeElement = target.closest<HTMLElement>(ROW_SCOPE_SELECTOR);
  const currentTarget = event.currentTarget;
  if (!scopeElement || !scopeElement.contains(currentTarget)) {
    return;
  }

  const row = ctx.table.getRow(rowId, true);

  switch (event.key) {
    case 'ArrowDown':
    case 'ArrowUp':
    case 'Home':
    case 'End': {
      if (ctx.withCellSelection && !ctx.listView) {
        return;
      }

      event.preventDefault();
      const rows = collectScopeRows(scopeElement, getRowKeyboardScope(scopeElement), []);
      const currentIndex = rows.indexOf(target);
      const nextIndex =
        event.key === 'ArrowDown'
          ? currentIndex + 1
          : event.key === 'ArrowUp'
            ? currentIndex - 1
            : event.key === 'Home'
              ? 0
              : rows.length - 1;
      rows[nextIndex]?.focus();
      return;
    }

    case 'F2':
    case 'Enter': {
      if (row.getIsGrouped()) {
        if (event.key === 'Enter') {
          event.preventDefault();
          row.toggleExpanded();
        }
        return;
      }

      if (!ctx.listView && ctx.withEditing) {
        const renderedIds = new Set(
          Array.from(target.children, (cell) => cell.getAttribute('data-column-id'))
        );
        const first = row
          .getVisibleCells()
          .find((cell) => renderedIds.has(cell.column.id) && cell.getCanEdit());
        if (first) {
          event.preventDefault();
          row.startEditing(ctx.editingMode === 'row' ? undefined : first.column.id);
          return;
        }
      }

      if (event.key === 'F2') {
        return;
      }

      ctx.onRowClick?.(row, event as unknown as React.MouseEvent);
      if (ctx.withRowExpansion && row.getCanExpand()) {
        event.preventDefault();
        row.toggleExpanded();
      }
      return;
    }

    case ' ': {
      if (row.getIsGrouped()) {
        event.preventDefault();
        row.toggleExpanded();
        return;
      }

      if (canSelectOnClick(ctx, row)) {
        event.preventDefault();
        toggleRowSelection(ctx, row, event.shiftKey);
      }
      return;
    }

    case 'Escape': {
      target.blur();
      break;
    }

    default:
  }
}
