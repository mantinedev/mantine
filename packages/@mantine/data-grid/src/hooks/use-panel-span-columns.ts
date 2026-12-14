import { useCallback, useMemo, useRef, useState } from 'react';
import type { RowData } from '@tanstack/react-table';
import type { DataGridColumnDef, DataGridTable } from '../DataGrid.types';

export const registerPanelSpanView = Symbol('registerPanelSpanView');

export type RegisterPanelSpanView = (rendersPanels: boolean) => () => void;

function boundPanelSpans<TData extends RowData>(
  columns: readonly DataGridColumnDef<TData>[],
  defaultColumn: Partial<DataGridColumnDef<TData>> | undefined
): readonly DataGridColumnDef<TData>[] {
  let changed = false;
  const bounded = columns.map((column) => {
    if ('columns' in column && column.columns) {
      const children = boundPanelSpans(column.columns, defaultColumn);
      if (children !== column.columns) {
        changed = true;
        return { ...column, columns: children };
      }
      return column;
    }

    const span = column.spanRows ?? defaultColumn?.spanRows;
    if (!span || (column.enableCellSpanning ?? defaultColumn?.enableCellSpanning) === false) {
      return column;
    }
    changed = true;
    const spanRows: typeof column.spanRows = (ctx) =>
      (ctx.previousRow.getIsGrouped() || !ctx.previousRow.getIsExpanded()) &&
      (typeof span === 'function'
        ? span(ctx)
        : ctx.value != null && Object.is(ctx.anchorValue, ctx.value));
    return { ...column, spanRows };
  });
  return changed ? bounded : columns;
}

export function usePanelSpanColumns<TData extends RowData>(
  options: DataGridTable<TData>['options'],
  detailExpansion: boolean,
  previousTable: DataGridTable<TData> | null
) {
  const views = useRef({ count: 0, panels: 0 });
  const [withPanels, setWithPanels] = useState(true);
  const register = useCallback<RegisterPanelSpanView>((rendersPanels) => {
    const current = views.current;
    current.count++;
    current.panels += Number(rendersPanels);
    setWithPanels(current.panels > 0);
    return () => {
      current.count--;
      current.panels -= Number(rendersPanels);
      setWithPanels(current.count === 0 || current.panels > 0);
    };
  }, []);
  const { columns, defaultColumn } = options;
  const active = detailExpansion && options.enableCellSpanning !== false;
  const bounded = useMemo(
    () => (active ? boundPanelSpans(columns, defaultColumn) : columns),
    [active, columns, defaultColumn]
  );
  const expanded =
    options.manualExpanding && bounded !== columns && withPanels
      ? (options.atoms?.expanded?.get() ??
        options.state?.expanded ??
        previousTable?.store.state.expanded ??
        options.initialState?.expanded)
      : undefined;
  const effective = useMemo(
    () => (!withPanels || bounded === columns ? columns : bounded.slice()),
    [withPanels, bounded, columns, expanded, options.getIsRowExpanded]
  );
  return { columns: effective, register: bounded === columns ? undefined : register };
}
