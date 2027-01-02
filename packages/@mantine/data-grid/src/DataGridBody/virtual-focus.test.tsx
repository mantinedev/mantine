import { act } from 'react';
import { render } from '@mantine-tests/core';
import { DataGrid } from '../DataGrid';
import { useDataGrid } from '../hooks';
import { mockVirtualViewport } from '../virtual-test-utils';
const columns = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'age', header: 'Age' },
];
const manyRows = Array.from({ length: 200 }, (_, index) => ({
  id: 'r' + index,
  name: 'N' + index,
  age: index,
}));
function Grid() {
  const store = useDataGrid({ data: manyRows, columns, getRowId: (row) => row.id });
  return <DataGrid store={store} virtualize="rows" height={300} />;
}
describe('issue 9733', () => {
  let restore: () => void;
  beforeEach(() => {
    restore = mockVirtualViewport();
  });
  afterEach(() => {
    restore();
  });
  it('keeps focus when the focused row is virtualized out', () => {
    const { container } = render(<Grid />);
    const first = container.querySelector<HTMLElement>('[role="row"][data-row-id="r0"]')!;
    act(() => first.focus());
    expect(first).toHaveFocus();
    const sc = container.querySelector<HTMLElement>('[data-dg-scroll]')!;

    act(() => {
      sc.scrollTop = 4000;
      sc.dispatchEvent(new Event('scroll'));
    });
    expect(document.activeElement).not.toBe(document.body);
  });
});
