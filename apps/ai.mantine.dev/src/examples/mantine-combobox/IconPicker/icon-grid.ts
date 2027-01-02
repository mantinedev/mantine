import type { IconValue } from './icons';

export type GridRow =
  | { kind: 'header'; label: string }
  | { kind: 'icons'; start: number; count: number };

export function createGrid(results: IconValue[], recent: IconValue[], columns: number) {
  const icons: IconValue[] = [];
  const rows: GridRow[] = [];
  const iconRows: number[] = [];
  const rowOffsets: number[] = [];
  let offset = 0;

  const addRow = (row: GridRow) => {
    rowOffsets.push(offset);
    rows.push(row);
    offset += row.kind === 'header' ? 28 : 44;
  };

  const addIcons = (items: IconValue[]) => {
    for (let start = 0; start < items.length; start += columns) {
      const chunk = items.slice(start, start + columns);
      const rowIndex = rows.length;
      addRow({ kind: 'icons', start: icons.length, count: chunk.length });
      icons.push(...chunk);
      iconRows.push(...chunk.map(() => rowIndex));
    }
  };

  if (recent.length) {
    addRow({ kind: 'header', label: 'Recent' });
    addIcons(recent);
    addRow({ kind: 'header', label: 'All icons' });
  }

  const resultsStart = icons.length;
  addIcons(results);

  return { icons, rows, iconRows, rowOffsets, resultsStart };
}

export function moveInGrid(
  grid: ReturnType<typeof createGrid>,
  index: number,
  key: string,
  pageRows: number
) {
  const last = grid.icons.length - 1;
  if (last < 0) {
    return -1;
  }
  if (key === 'Home') {
    return 0;
  }
  if (key === 'End') {
    return last;
  }
  if (index < 0) {
    return 0;
  }
  if (key === 'ArrowLeft') {
    return Math.max(0, index - 1);
  }
  if (key === 'ArrowRight') {
    return Math.min(last, index + 1);
  }

  const iconRows = grid.rows.flatMap((row, rowIndex) => (row.kind === 'icons' ? [rowIndex] : []));
  const current = iconRows.indexOf(grid.iconRows[index]);
  const direction = key === 'ArrowUp' || key === 'PageUp' ? -1 : 1;
  const distance = key === 'PageUp' || key === 'PageDown' ? pageRows : 1;
  const targetRow =
    grid.rows[iconRows[Math.max(0, Math.min(iconRows.length - 1, current + direction * distance))]];
  const currentRow = grid.rows[grid.iconRows[index]];
  if (targetRow.kind !== 'icons' || currentRow.kind !== 'icons') {
    return index;
  }
  return targetRow.start + Math.min(index - currentRow.start, targetRow.count - 1);
}
