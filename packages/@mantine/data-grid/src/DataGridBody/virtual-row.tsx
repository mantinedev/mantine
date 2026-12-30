import React, { memo } from 'react';
import { Column, Row } from '@tanstack/react-table';
import {
  ExpandedRowIdContext,
  RowSelectionDescriptionContext,
  useDataGridContext,
} from '../DataGrid.context';
import type { DataGridFeatures } from '../table-features';
import { ExpandedRowUtilityCells, getDataColumnCount } from './body-states';
import { getGroupLabelCell, GroupRowCell } from './group-cell';
import {
  getGroupRowProps,
  getRowProps,
  handleRowKeyDown,
  hasExpandedPanel,
} from './row-interactions';
import { isSameRenderState } from './row-render-state';
import { useRowSelectionDescriptionId } from './row-selection';
import type { VirtualColumns } from './use-virtual-columns';
import { VirtualCell } from './virtual-cell';

type GridRow = Row<DataGridFeatures, any>;

interface VirtualRowProps {
  row: GridRow;
  rowIndex: number;
  tabStop: boolean;
  withRowSelectionState: boolean;
  ariaRowIndex: number;
  visibleColumns: Column<DataGridFeatures, any, unknown>[];
  firstDataColumnIndex: number;
  columns: VirtualColumns;
  selectionEntryId: string | undefined;
  /** Values the row renders, the row re-renders only when one of them changes */
  renderState: unknown[];
}

function VirtualRowComponent({
  row,
  rowIndex,
  tabStop,
  withRowSelectionState,
  ariaRowIndex,
  visibleColumns,
  firstDataColumnIndex,
  columns,
  selectionEntryId,
}: VirtualRowProps) {
  const ctx = useDataGridContext();
  const panelId = React.useId();
  const cells = row.getVisibleCells();
  const isGroupRow = ctx.withGrouping && row.getIsGrouped();
  const descriptionId = useRowSelectionDescriptionId(
    ctx,
    !isGroupRow && columns.isColumnRendered(firstDataColumnIndex)
      ? cells[firstDataColumnIndex]
      : undefined,
    'virtualCell'
  );
  const rowHeight = ctx.getRowHeight?.(row);
  const rowStyle =
    typeof rowHeight === 'number'
      ? ({ '--dg-row-height': `${rowHeight}px` } as React.CSSProperties)
      : undefined;
  const autoHeight = rowHeight === 'auto' || undefined;

  if (isGroupRow) {
    const labelCell = getGroupLabelCell(cells, ctx.withColumnPinning, columns.isColumnRendered);
    return (
      <div
        role="row"
        aria-rowindex={ariaRowIndex}
        data-auto-height={autoHeight}
        {...getGroupRowProps(ctx, row, rowIndex, labelCell.id !== undefined, tabStop)}
        onKeyDown={(event) => handleRowKeyDown(event, ctx)}
        {...ctx.getStyles('virtualRow', { style: rowStyle })}
      >
        {columns.renderColumns((cellIndex) => (
          <GroupRowCell
            key={cells[cellIndex].id}
            component="div"
            role="gridcell"
            aria-colindex={cellIndex + 1}
            cell={cells[cellIndex]}
            labelCell={labelCell}
            style={{ width: `var(--dg-col-${cellIndex})` }}
          />
        ))}
      </div>
    );
  }

  const panelProps = hasExpandedPanel(ctx, row) ? ctx.getStyles('expandedRow') : null;
  const id = panelProps && !('id' in panelProps) ? panelId : undefined;
  const rowProps = getRowProps(
    ctx,
    row,
    rowIndex,
    'virtualRow',
    {
      role: 'row',
      'aria-rowindex': ariaRowIndex,
      'data-auto-height': autoHeight,
      onKeyDown: (event) => handleRowKeyDown(event, ctx),
      style: rowStyle,
    },
    tabStop
  );

  return (
    <ExpandedRowIdContext value={id}>
      <div
        aria-selected={
          withRowSelectionState && rowProps.role === 'row' && row.getCanSelect()
            ? row.getIsSelected()
            : undefined
        }
        {...rowProps}
      >
        <RowSelectionDescriptionContext value={descriptionId}>
          {columns.renderColumns((cellIndex) => (
            <VirtualCell
              key={cells[cellIndex].id}
              cell={cells[cellIndex]}
              cellIndex={cellIndex}
              isFirstDataCell={cellIndex === firstDataColumnIndex}
              isSelectionEntry={cells[cellIndex].id === selectionEntryId}
            />
          ))}
        </RowSelectionDescriptionContext>
      </div>
      {panelProps && (
        <div
          role="row"
          aria-rowindex={ariaRowIndex + 1}
          data-expanded-row
          {...ctx.getStyles('virtualRow')}
        >
          <ExpandedRowUtilityCells virtual columns={visibleColumns} />
          <div
            id={id}
            role="gridcell"
            aria-colindex={firstDataColumnIndex + 1}
            aria-colspan={getDataColumnCount(visibleColumns)}
            {...panelProps}
          >
            {ctx.renderExpandedRow!({ row })}
          </div>
        </div>
      )}
    </ExpandedRowIdContext>
  );
}

export const VirtualRow = memo(
  VirtualRowComponent,
  (prev, next) =>
    prev.row === next.row &&
    prev.rowIndex === next.rowIndex &&
    prev.tabStop === next.tabStop &&
    prev.withRowSelectionState === next.withRowSelectionState &&
    prev.ariaRowIndex === next.ariaRowIndex &&
    prev.visibleColumns === next.visibleColumns &&
    prev.firstDataColumnIndex === next.firstDataColumnIndex &&
    prev.selectionEntryId === next.selectionEntryId &&
    prev.columns.windowKey === next.columns.windowKey &&
    isSameRenderState(prev.renderState, next.renderState)
);
