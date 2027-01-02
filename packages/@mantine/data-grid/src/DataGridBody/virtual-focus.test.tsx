import { act } from 'react';
import { fireEvent } from '@testing-library/react';
import { render } from '@mantine-tests/core';
import { DataGrid, DataGridProps } from '../DataGrid';
import { useDataGrid, UseDataGridOptions } from '../hooks';
import { mockVirtualViewport } from '../virtual-test-utils';

const columns = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'age', header: 'Age' },
];

const manyRows = Array.from({ length: 200 }, (_, index) => ({
  id: `r${index}`,
  name: `N${index}`,
  age: index,
}));

let lastStore: ReturnType<typeof useDataGrid> | null = null;

function Grid({
  storeOptions,
  ...props
}: Omit<DataGridProps<any>, 'store'> & {
  storeOptions?: Partial<UseDataGridOptions<any>>;
}) {
  const store = useDataGrid({
    data: manyRows,
    columns,
    getRowId: (row: any) => row.id,
    ...storeOptions,
  });
  lastStore = store;
  return <DataGrid store={store} {...props} />;
}

const row = (container: HTMLElement, id: string) =>
  container.querySelector<HTMLElement>(`[role="row"][data-row-id="${id}"]`);

const scrollTo = (container: HTMLElement, top: number) => {
  const scrollContainer = container.querySelector<HTMLElement>('[data-dg-scroll]')!;
  act(() => {
    scrollContainer.scrollTop = top;
    scrollContainer.dispatchEvent(new Event('scroll'));
  });
};

describe('issue 9733', () => {
  let restore: () => void;
  beforeEach(() => {
    restore = mockVirtualViewport();
  });
  afterEach(() => {
    restore();
  });

  it('keeps focus when the focused row is virtualized out', () => {
    const { container } = render(<Grid virtualize="rows" height={300} />);
    const first = row(container, 'r0')!;
    act(() => first.focus());
    expect(first).toHaveFocus();

    scrollTo(container, 4000);
    expect(document.activeElement).not.toBe(document.body);
  });

  it('keeps the focused row rendered while it holds focus and moves focus to the next row', () => {
    const { container } = render(<Grid virtualize="rows" height={300} />);
    const first = row(container, 'r0')!;
    act(() => first.focus());
    expect(first).toHaveFocus();

    fireEvent.keyDown(first, { key: 'ArrowDown' });
    const second = row(container, 'r1')!;
    expect(second).toHaveFocus();

    scrollTo(container, 4000);
    expect(second).toHaveFocus();
    expect(row(container, 'r1')).not.toBeNull();
  });

  it('does not take focus from an element outside the grid when the grid scrolls', () => {
    const { container } = render(<Grid virtualize="rows" height={300} />);
    const first = row(container, 'r0')!;
    act(() => first.focus());
    fireEvent.keyDown(first, { key: 'Escape' });

    const outside = document.createElement('button');
    document.body.appendChild(outside);
    act(() => outside.focus());
    expect(outside).toHaveFocus();

    scrollTo(container, 4000);
    expect(outside).toHaveFocus();

    scrollTo(container, 8000);
    expect(outside).toHaveFocus();

    outside.remove();
  });

  it('keeps the cell selection when the grid scrolls', () => {
    const { container } = render(
      <Grid virtualize="rows" height={300} storeOptions={{ withCellSelection: true }} />
    );

    act(() =>
      lastStore!.table.selectCellRange({
        anchorRowId: 'r0',
        anchorColumnId: 'name',
        focusRowId: 'r2',
        focusColumnId: 'age',
      })
    );

    const selected = () =>
      Array.from(container.querySelectorAll<HTMLElement>('[role="gridcell"][data-selected]'));
    expect(selected().length).toBeGreaterThan(0);

    scrollTo(container, 4000);
    expect(selected().length).toBe(0);

    scrollTo(container, 0);
    expect(selected().length).toBe(6);
    expect(selected()[0].closest('[data-row-id]')).toHaveAttribute('data-row-id', 'r0');
  });
});
