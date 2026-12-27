import React, { useCallback, useEffect, useRef } from 'react';
import { Cell } from '@tanstack/react-table';
import { TextInput, Tooltip } from '@mantine/core';
import { useDataGridContext } from '../DataGrid.context';
import { getColumnLabel } from '../get-column-label';
import type { DataGridFeatures } from '../table-features';

type GridCell = Cell<DataGridFeatures, any, unknown>;

const FOCUSABLE_SELECTOR = 'input, textarea, select, button, [tabindex]:not([tabindex="-1"])';

const stopPropagation = (event: React.SyntheticEvent) => event.stopPropagation();

function focusElement(element: HTMLElement | null | undefined) {
  if (!element) {
    return;
  }

  element.focus();
  if (element instanceof HTMLInputElement && !element.readOnly) {
    element.select();
  }
}

function getEditorSelection(input: EventTarget) {
  if (!(input instanceof HTMLInputElement) || input.ownerDocument.activeElement !== input) {
    return null;
  }

  const { value, selectionStart, selectionEnd, selectionDirection } = input;
  return { input, value, selectionStart, selectionEnd, selectionDirection };
}

function getRowEditorFocusables(rowElement: HTMLElement) {
  return Array.from(rowElement.querySelectorAll<HTMLElement>('[data-editing]')).flatMap((cell) =>
    Array.from(cell.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
      (element) => !(element as HTMLInputElement | HTMLButtonElement).disabled
    )
  );
}

interface CellEditingAttributes {
  'data-editing': true | undefined;
  'data-dirty': true | undefined;
  'data-invalid': true | undefined;
  'aria-invalid': true | undefined;
}

interface CellEditingHandlers {
  onClick: ((event: React.MouseEvent) => void) | undefined;
  onDoubleClick: ((event: React.MouseEvent) => void) | undefined;
  onKeyDown: ((event: React.KeyboardEvent) => void) | undefined;
}

export function useCellEditing<T extends HTMLElement>(
  cell: GridCell,
  elementRef: React.RefObject<T | null>
) {
  const ctx = useDataGridContext();
  const { row, column } = cell;
  const meta = column.columnDef.meta;
  const editing = ctx.store.editing;
  const canEdit = ctx.withEditing && cell.getCanEdit();
  const isEditing = canEdit && cell.getIsEditing();
  const isSaving = isEditing && row.getIsSaving();
  const isRejected = isEditing && editing?.status === 'rejected';
  const error = isEditing ? cell.getEditingError() : undefined;
  const invalid = error !== undefined || isRejected;
  const status =
    meta?.utility || meta?.type === 'actions'
      ? undefined
      : ctx.table.options.getCellStatus?.({ row, columnId: column.id, value: cell.getValue() });

  const focusFirstEditor =
    isEditing &&
    ctx.editingMode === 'row' &&
    (!editing?.columnId || !ctx.table.getColumn(editing.columnId)?.getCanEdit());
  const isFocusTarget = isEditing && !focusFirstEditor && editing?.columnId === column.id;

  const editCellRef = useRef<HTMLDivElement>(null);
  const wasEditingRef = useRef(false);
  const focusMovedRef = useRef(false);
  const savedSelectionRef = useRef<ReturnType<typeof getEditorSelection>>(null);

  useEffect(() => {
    if (!meta?.editComponent && (isSaving || isRejected)) {
      return;
    }

    const element = elementRef.current;
    if (
      isFocusTarget ||
      (focusFirstEditor &&
        element &&
        element.parentElement?.querySelector(':scope > [data-editing][data-column-id]') === element)
    ) {
      focusElement(editCellRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR));
    }
  }, [isFocusTarget, focusFirstEditor]);

  useEffect(() => {
    const selection = savedSelectionRef.current;
    if (!selection) {
      return undefined;
    }

    const { input, value, selectionStart, selectionEnd, selectionDirection } = selection;
    const doc = input.ownerDocument;
    if (isSaving) {
      const cancel = () => {
        savedSelectionRef.current = null;
      };
      doc.addEventListener('focusin', cancel, true);
      doc.addEventListener('pointerdown', cancel, true);
      return () => {
        doc.removeEventListener('focusin', cancel, true);
        doc.removeEventListener('pointerdown', cancel, true);
      };
    }

    savedSelectionRef.current = null;
    if (isRejected && editCellRef.current?.contains(input)) {
      if (doc.activeElement === doc.body) {
        input.focus({ preventScroll: true });
      }
      if (
        doc.activeElement === input &&
        input.value === value &&
        (input.selectionStart !== selectionStart ||
          input.selectionEnd !== selectionEnd ||
          input.selectionDirection !== selectionDirection)
      ) {
        input.setSelectionRange(selectionStart, selectionEnd, selectionDirection ?? undefined);
      }
    }
    return undefined;
  }, [isSaving, isRejected]);

  useEffect(() => {
    if (wasEditingRef.current && !isEditing && !focusMovedRef.current) {
      const element = elementRef.current;
      const active = document.activeElement;
      if (element && (!active || active === document.body || element.contains(active))) {
        const target = element.hasAttribute('tabindex')
          ? element
          : element.closest<HTMLElement>('[data-row-id][tabindex]');
        target?.focus();
      }
    }
    wasEditingRef.current = isEditing;
    focusMovedRef.current = false;
  }, [isEditing]);

  const start = useCallback(
    (event: React.SyntheticEvent) => {
      event.stopPropagation();
      row.startEditing(column.id);
    },
    [row, column.id]
  );

  const handlers: CellEditingHandlers = {
    onClick: canEdit && !isEditing && ctx.editTrigger === 'click' ? start : undefined,
    onDoubleClick: canEdit && !isEditing && ctx.editTrigger === 'doubleClick' ? start : undefined,
    onKeyDown:
      canEdit && !isEditing
        ? (event) => {
            if (event.target !== event.currentTarget) {
              return;
            }
            if (event.key === 'Enter' || event.key === 'F2') {
              event.preventDefault();
              row.startEditing(column.id);
            }
          }
        : undefined,
  };

  const attributes: CellEditingAttributes = {
    'data-editing': isEditing || undefined,
    'data-dirty': status === 'dirty' || undefined,
    'data-invalid': invalid || status === 'invalid' || undefined,
    'aria-invalid': invalid || undefined,
  };

  const handleEditorKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Tab' && ctx.editingMode === 'row') {
      const rowElement = event.currentTarget.closest<HTMLElement>('[data-row-id]');
      const focusables = rowElement ? getRowEditorFocusables(rowElement) : [];
      const index = focusables.indexOf(document.activeElement as HTMLElement);
      if (index !== -1) {
        event.preventDefault();
        const step = event.shiftKey ? -1 : 1;
        focusElement(focusables[(index + step + focusables.length) % focusables.length]);
      }
    } else if (!event.defaultPrevented) {
      if (event.key === 'Enter') {
        event.preventDefault();
        const selection = meta?.editComponent ? null : getEditorSelection(event.target);
        if (row.saveEditing()) {
          savedSelectionRef.current = selection;
        }
      } else if (event.key === 'Escape') {
        event.preventDefault();
        row.cancelEditing();
      }
    }

    event.stopPropagation();
  };

  const onChange = (value: unknown) => cell.setEditingValue(value);
  const onSave = () => {
    row.saveEditing();
  };
  const handleEditorBlur =
    ctx.editingMode === 'cell'
      ? (event: React.FocusEvent<HTMLDivElement>) => {
          const next = event.relatedTarget;
          const editor = event.currentTarget;
          const portal = next instanceof Element ? next.closest('[data-portal]') : null;
          if (
            (next instanceof Node && editor.contains(next)) ||
            (portal && !portal.contains(editor))
          ) {
            return;
          }
          focusMovedRef.current = next instanceof Element;
          const finishBlur = () => {
            if (row.getIsSaving()) {
              return;
            }
            if (ctx.table.options.cellEditOnBlur === 'cancel') {
              row.cancelEditing();
            } else if (!isRejected || meta?.editComponent) {
              onSave();
            }
          };
          if (portal && meta?.editComponent) {
            queueMicrotask(() => {
              if (editCellRef.current === editor && focusMovedRef.current && cell.getIsEditing()) {
                finishBlur();
              }
            });
          } else {
            finishBlur();
          }
        }
      : undefined;
  const onCancel = () => row.cancelEditing();
  const resetFocusMoved = () => {
    focusMovedRef.current = false;
  };
  const value = isEditing ? cell.getEditingValue() : undefined;

  const editor = isEditing ? (
    <div
      ref={editCellRef}
      onKeyDown={handleEditorKeyDown}
      onBlur={handleEditorBlur}
      onFocus={resetFocusMoved}
      onMouseDown={stopPropagation}
      onClick={stopPropagation}
      onDoubleClick={stopPropagation}
      {...ctx.getStyles('editCell')}
    >
      {meta?.editComponent ? (
        meta.editComponent({ value, onChange, onSave, onCancel, error, cell })
      ) : (
        <Tooltip
          label={error}
          disabled={error === undefined}
          opened={error !== undefined}
          position="bottom-start"
        >
          <TextInput
            variant="unstyled"
            data-editor
            aria-label={getColumnLabel(column)}
            attributes={
              isRejected && ctx.editingMode === 'cell'
                ? { input: { 'aria-invalid': true } }
                : undefined
            }
            value={String(value ?? '')}
            onChange={(event) => onChange(event.currentTarget.value)}
            disabled={isSaving}
            error={error !== undefined}
          />
        </Tooltip>
      )}
    </div>
  ) : null;

  return { attributes, handlers, editor };
}
