import React, { useRef } from 'react';
import type { Column, Row } from '@tanstack/react-table';
import { useIsomorphicEffect } from '@mantine/hooks';
import { getOrderedVisibleColumns } from '../column-cell-props';
import { DataGridRowsScope, ExpandedRowIdContext, useDataGridContext } from '../DataGrid.context';
import type { DataGridFeatures } from '../table-features';
import {
  ExpandedRowUtilityCells,
  getDataColumnCount,
  resolveEmptyState,
  SkeletonRows,
} from './body-states';
import { GroupRow } from './group-row';
import { hasExpandedPanel } from './row-interactions';
import { getRowRenderState } from './row-render-state';
import { flattenRowSections, getRowSectionsCount } from './row-sections';
import { TableRow } from './table-row';
import { getCellSelectionEntryId } from './use-cell-selection';

interface TableRowWithPanelProps {
  row: Row<DataGridFeatures, any>;
  visibleColumns: Column<DataGridFeatures, any, unknown>[];
  colSpan: number;
  children: React.ReactNode;
}

function TableRowWithPanel({ row, visibleColumns, colSpan, children }: TableRowWithPanelProps) {
  const ctx = useDataGridContext();
  const panelId = React.useId();
  const panelProps = hasExpandedPanel(ctx, row) ? ctx.getStyles('expandedRow') : null;
  const id = panelProps && !('id' in panelProps) ? panelId : undefined;

  return (
    <ExpandedRowIdContext value={id}>
      {children}
      {panelProps && (
        <tr data-expanded-row {...ctx.getStyles('tr')}>
          <ExpandedRowUtilityCells virtual={false} columns={visibleColumns} />
          <td id={id} colSpan={colSpan} {...panelProps}>
            {ctx.renderExpandedRow!({ row })}
          </td>
        </tr>
      )}
    </ExpandedRowIdContext>
  );
}

export function DataGridBody() {
  const ctx = useDataGridContext();
  const sections = ctx.rowSections;
  const { top: topRows, center: rows, bottom: bottomRows } = sections;
  const allEmpty = getRowSectionsCount(sections) === 0;
  const emptyStateContent = !ctx.loading && allEmpty ? resolveEmptyState(ctx) : null;
  const visibleColumns = getOrderedVisibleColumns(ctx.table);
  const totalColumns = visibleColumns.length;
  const dataColumnCount = getDataColumnCount(visibleColumns);
  const withCellSpanning =
    ctx.table.options.enableCellSpanning !== false &&
    visibleColumns.some(
      (column) =>
        column.columnDef.enableCellSpanning !== false &&
        (!!column.columnDef.spanRows || !!column.columnDef.spanColumns)
    );
  const selectionEntryId = getCellSelectionEntryId(
    ctx,
    flattenRowSections(sections),
    0,
    (cell) => !cell.getIsCovered()
  );

  const rowsRef = useRef<HTMLTableSectionElement[]>([]);
  const setSectionRef = (index: number) => (node: HTMLTableSectionElement | null) => {
    if (node) {
      rowsRef.current[index] = node;
    } else {
      delete rowsRef.current[index];
    }
  };

  useIsomorphicEffect(() => {
    let index = 0;
    rowsRef.current.forEach((section) => {
      for (const child of Array.from(section.children)) {
        if (child.hasAttribute('data-row-id')) {
          const value = String(index);
          if (child.getAttribute('data-row-index') !== value) {
            child.setAttribute('data-row-index', value);
          }
          index += 1;
        }
      }
    });
  });

  const renderRows = (rowList: typeof rows, startIndex = 0) =>
    rowList.map((row, i) => {
      const globalIndex = startIndex + i;
      const rowSelectionEntryId =
        selectionEntryId !== undefined &&
        row.getVisibleCells().some((cell) => cell.id === selectionEntryId)
          ? selectionEntryId
          : undefined;
      const renderState = getRowRenderState(ctx, row, {
        rowIndex: globalIndex,
        tabStop: globalIndex === 0,
        selectionEntryId: rowSelectionEntryId,
        withCellSpanning,
      });
      return (
        <TableRowWithPanel
          key={row.id}
          row={row}
          visibleColumns={visibleColumns}
          colSpan={dataColumnCount + (ctx.withLastColumnResizeBuffer ? 1 : 0)}
        >
          {ctx.withGrouping && row.getIsGrouped() ? (
            <GroupRow row={row} rowIndex={globalIndex} renderState={renderState} />
          ) : (
            <TableRow
              row={row}
              rowIndex={globalIndex}
              selectionEntryId={rowSelectionEntryId}
              renderState={renderState}
            />
          )}
        </TableRowWithPanel>
      );
    });

  if (ctx.withSkeletonRows) {
    return (
      <tbody {...ctx.getStyles('tbody')}>
        <SkeletonRows virtual={false} columns={visibleColumns} />
      </tbody>
    );
  }

  return (
    <DataGridRowsScope value={ctx}>
      {topRows.length > 0 && (
        <tbody ref={setSectionRef(0)} data-pinned="top" {...ctx.getStyles('tbody')}>
          {renderRows(topRows, 0)}
        </tbody>
      )}
      <tbody ref={setSectionRef(1)} {...ctx.getStyles('tbody')}>
        {emptyStateContent != null ? (
          <tr data-empty-row {...ctx.getStyles('tr')}>
            <td
              colSpan={totalColumns + (ctx.withLastColumnResizeBuffer ? 1 : 0)}
              {...ctx.getStyles('emptyState')}
            >
              {emptyStateContent}
            </td>
          </tr>
        ) : (
          renderRows(rows, topRows.length)
        )}
      </tbody>
      {bottomRows.length > 0 && (
        <tbody ref={setSectionRef(2)} data-pinned="bottom" {...ctx.getStyles('tbody')}>
          {renderRows(bottomRows, topRows.length + rows.length)}
        </tbody>
      )}
    </DataGridRowsScope>
  );
}
