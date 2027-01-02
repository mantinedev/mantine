import React, { createContext, use, useState } from 'react';
import { Cell, Column, Row, Table as ReactTable } from '@tanstack/react-table';
import { GetStylesApi } from '@mantine/core';
import type { DataGridFactory, DataGridProps } from './DataGrid';
import type { DataGridEmptyStatePayload } from './DataGrid.types';
import type { RowSections } from './DataGridBody/row-sections';
import type { DataGridHeaderInteractions } from './DataGridHeader/use-header-interactions';
import type { DataGridStore } from './hooks';
import { DataGridLabels } from './labels';
import type { DataGridFeatures } from './table-features';

export interface DataGridContextValue {
  getStyles: GetStylesApi<DataGridFactory>;
  store: DataGridStore;
  table: ReactTable<DataGridFeatures, any>;
  getRowHeight?: (row: Row<DataGridFeatures, any>) => number | 'auto';
  getRowProps?: DataGridProps['getRowProps'];
  estimateRowHeight?: number;
  withSorting: boolean;
  sortedIcon: React.ReactNode | undefined;
  unsortedIcon: React.ReactNode | undefined;
  withGlobalFilter: boolean;
  withPagination: boolean;
  withColumnResizing: boolean;
  withLastColumnResizing: boolean;
  withLastColumnResizeBuffer: boolean;
  withColumnPinning: boolean;
  withColumnVisibility: boolean;
  withColumnReorder: boolean;
  withRowSelection: boolean;
  withRowExpansion: boolean;
  striped: 'odd' | 'even' | false;
  getRowNumber: (row: Row<DataGridFeatures, any>) => number | undefined;
  withRowVirtualization: boolean;
  withColumnVirtualization: boolean;
  withGrouping: boolean;
  withRowPinning: boolean;
  /** Rendered rows split into top pinned, center and bottom pinned sections */
  rowSections: RowSections<any>;
  withEditing: boolean;
  withTreeData: boolean;
  withRowReorder: boolean;
  withCellSelection: boolean;
  aggregatedColumnIds: string[];
  onRowOrderChange?: (reorderedData: any[]) => void;
  tableLayout: 'fixed' | 'auto';
  expandOnRowClick: boolean;
  editingMode: 'cell' | 'row' | undefined;
  labels: DataGridLabels;
  renderExpandedRow?: (props: { row: Row<DataGridFeatures, any> }) => React.ReactNode;
  emptyState?: React.ReactNode | ((payload: DataGridEmptyStatePayload<any>) => React.ReactNode);
  onRowClick?: (row: Row<DataGridFeatures, any>, event: React.MouseEvent) => void;
  filterRowClicks: boolean;
  onRowDoubleClick?: (row: Row<DataGridFeatures, any>, event: React.MouseEvent) => void;
  onCellClick?: (cell: Cell<DataGridFeatures, any, unknown>, event: React.MouseEvent) => void;
  editTrigger: 'click' | 'doubleClick';
  selectOnRowClick: boolean;
  listView: false | 'cards' | 'flat';
  renderListItem?: (props: { row: Row<DataGridFeatures, any> }) => React.ReactNode;
  withColumnMenu: boolean;
  columnMenuItems?: (column: Column<DataGridFeatures, any, unknown>) => React.ReactNode;
  headerInteractions: DataGridHeaderInteractions;
  toolbarHidden: boolean;
  withTreeLines: boolean;
  theadRef: (node: HTMLElement | null) => void;
  loading: boolean;
  skeletonRowCount: number;
  withSkeletonRows: boolean;
  /** Changes whenever something that every body row renders changes, see `useRowsRenderKey` */
  rowsRenderKey: number;
}

const DataGridContext = createContext<DataGridContextValue | null>(null);
const DataGridRowsContext = createContext<DataGridContextValue | null>(null);
export const ExpandedRowIdContext = createContext<string | undefined>(undefined);
export const RowSelectionDescriptionContext = createContext<
  { id: string; cellId: string } | undefined
>(undefined);

interface DataGridProviderProps {
  value: DataGridContextValue;
  children: React.ReactNode;
}

export function DataGridProvider({ value, children }: DataGridProviderProps) {
  return (
    <DataGridContext value={value}>
      <DataGridRowsContext value={null}>
        <ExpandedRowIdContext value={undefined}>
          <RowSelectionDescriptionContext value={undefined}>
            {children}
          </RowSelectionDescriptionContext>
        </ExpandedRowIdContext>
      </DataGridRowsContext>
    </DataGridContext>
  );
}

export function useDataGridContext() {
  const rowsCtx = use(DataGridRowsContext);
  if (rowsCtx) {
    return rowsCtx;
  }

  const ctx = use(DataGridContext);
  if (!ctx) {
    throw new Error('DataGrid component was not found in the tree');
  }
  return ctx;
}

interface DataGridRowsScopeProps {
  value: DataGridContextValue;
  children: React.ReactNode;
}

/**
 * Gives memoized body rows a context value that never changes identity, so a context change
 * does not re-render every row. Its properties always read the latest value: rows decide when to
 * re-render with their own comparison, and event handlers created during an earlier render
 * still see the current callbacks and state.
 */
export function DataGridRowsScope({ value, children }: DataGridRowsScopeProps) {
  const [scope] = useState(() => {
    const holder = { current: value };
    const proxy = new Proxy({} as DataGridContextValue, {
      get: (_target, key) => holder.current[key as keyof DataGridContextValue],
    });
    return { holder, proxy };
  });
  scope.holder.current = value;

  return <DataGridRowsContext value={scope.proxy}>{children}</DataGridRowsContext>;
}
