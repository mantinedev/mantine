import { act } from '@testing-library/react';
import { render } from '@mantine-tests/core';
import { DataGrid } from '../DataGrid';
import type { DataGridColumnDef } from '../DataGrid.types';
import { DataGridStore, useDataGrid } from '../hooks';

const data = ['a', 'b', 'c', 'd'].map((id, index) => ({ id, value: index }));
type Item = (typeof data)[number];
const columns: DataGridColumnDef<Item>[] = [
  {
    header: 'Group',
    columns: [
      {
        accessorKey: 'value',
        spanRows: ({ anchorValue, value }) => Number(value) - Number(anchorValue) < 3,
      },
    ],
  },
];
let store: DataGridStore<Item>;

function Grid({ panels, manualExpanding }: { panels: boolean; manualExpanding: boolean }) {
  store = useDataGrid({
    data,
    columns,
    getRowId: (row) => row.id,
    withRowExpansion: true,
    withCellSelection: true,
    manualExpanding,
  });
  return <DataGrid store={store} renderExpandedRow={panels ? ({ row }) => row.id : undefined} />;
}

describe('@mantine/data-grid/detail panel selection geometry', () => {
  it.each([false, true])(
    'uses the rendered span for focus, selection and clipboard data (manualExpanding=%s)',
    (manualExpanding) => {
      const { container, rerender } = render(<Grid panels manualExpanding={manualExpanding} />);
      const spans = () =>
        Array.from(
          container.querySelectorAll<HTMLTableCellElement>('tbody td[data-column-id="value"]'),
          (cell) => cell.rowSpan
        );
      expect(spans()).toEqual([3, 1]);
      act(() => store.table.setExpanded({ a: true }));
      expect(spans()).toEqual([1, 3]);
      act(() => store.table.setFocusedCell('a', 'value'));
      act(() => store.table.moveCellSelection('down'));
      expect(store.table.getFocusedCell()?.id).toBe('b_value');
      expect(store.table.getSelectedCellIds()).toEqual(['b_value']);
      expect(store.table.getSelectedCellRangesData()).toEqual([[[1], [2], [3]]]);
      rerender(<Grid panels={false} manualExpanding={manualExpanding} />);
      expect(spans()).toEqual([3, 1]);
      expect(store.table.getSelectedCellIds()).toEqual(['a_value']);
      rerender(<Grid panels manualExpanding={manualExpanding} />);
      expect(spans()).toEqual([1, 3]);
      act(() => store.table.setExpanded({}));
      expect(spans()).toEqual([3, 1]);
      expect(store.table.getSelectedCellRangesData()).toEqual([[[0], [1], [2]]]);
    }
  );
});
