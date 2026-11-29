import type { DataGridContextValue } from '../DataGrid.context';
import type { DataGridCell } from '../DataGrid.types';
import { hasExpandedPanel } from './row-interactions';

export type PanelRowSpans = Map<string, number>;

export function getPanelRowSpans(ctx: DataGridContextValue): PanelRowSpans | undefined {
  if (!ctx.withRowExpansion || ctx.withTreeData || !ctx.renderExpandedRow) {
    return undefined;
  }

  const { rows, rowSpans } = ctx.table.getCellSpanIndex();
  let overrides: PanelRowSpans | undefined;
  for (const [columnId, spans] of Object.entries(rowSpans)) {
    for (let start = 0; start < rows.length; start += Math.max(1, spans[start])) {
      const end = start + spans[start];
      let anchor = start;
      for (let i = start + 1; i < end; i++) {
        if (hasExpandedPanel(ctx, rows[i - 1])) {
          overrides ??= new Map();
          overrides.set(rows[anchor].getAllCellsByColumnId()[columnId].id, i - anchor);
          anchor = i;
        }
      }
      if (anchor !== start) {
        overrides!.set(rows[anchor].getAllCellsByColumnId()[columnId].id, end - anchor);
      }
    }
  }

  return overrides;
}

export function getRenderedRowSpan(cell: DataGridCell<any>, overrides?: PanelRowSpans) {
  return overrides?.get(cell.id) ?? cell.getRowSpan();
}
