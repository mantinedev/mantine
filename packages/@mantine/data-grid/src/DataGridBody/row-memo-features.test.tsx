import { act } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { DataGrid, DataGridProps } from '../DataGrid';
import { DataGridColumnDef } from '../DataGrid.types';
import { useDataGrid, UseDataGridOptions } from '../hooks';
import { mockVirtualViewport } from '../virtual-test-utils';

interface Person {
  id: string;
  name: string;
  team: string;
}

const renders: Record<string, number> = {};

const columns: DataGridColumnDef<Person>[] = [
  {
    accessorKey: 'name',
    header: 'Name',
    cell: ({ row, getValue }) => {
      renders[row.id] = (renders[row.id] ?? 0) + 1;
      return getValue<string>();
    },
  },
  { accessorKey: 'team', header: 'Team' },
];

const people: Person[] = [
  { id: 'a', name: 'Alice', team: 'Red' },
  { id: 'b', name: 'Bob', team: 'Red' },
  { id: 'c', name: 'Charlie', team: 'Blue' },
];

let lastStore: ReturnType<typeof useDataGrid<Person>> | null = null;

function Grid({
  storeOptions,
  ...props
}: Omit<DataGridProps<Person>, 'store' | 'data'> & {
  storeOptions?: Partial<UseDataGridOptions<Person>>;
}) {
  const store = useDataGrid<Person>({
    data: people,
    columns,
    getRowId: (row) => row.id,
    withRowSelection: true,
    ...storeOptions,
  });
  lastStore = store;
  return <DataGrid store={store} {...props} />;
}

function resetRenders() {
  Object.keys(renders).forEach((key) => delete renders[key]);
}

function selectRow(id: string) {
  act(() => lastStore!.table.getRow(id).toggleSelected(true));
}

describe('@mantine/data-grid/row-memo-features', () => {
  beforeEach(resetRenders);

  it('re-renders only the selected row when row expansion is enabled', () => {
    render(
      <Grid
        storeOptions={{ withRowExpansion: true }}
        renderExpandedRow={({ row }) => <div>{row.original.team}</div>}
      />
    );
    resetRenders();

    selectRow('b');

    expect(renders).toStrictEqual({ b: 1 });
  });

  it('re-renders only the expanded row when a row is expanded', () => {
    render(
      <Grid
        storeOptions={{ withRowExpansion: true }}
        renderExpandedRow={({ row }) => <div>{row.original.team}</div>}
      />
    );
    resetRenders();

    act(() => lastStore!.table.getRow('b').toggleExpanded(true));

    expect(renders).toStrictEqual({ b: 1 });
    expect(document.querySelector('[data-expanded-row]')).toHaveTextContent('Red');
  });

  it('re-renders only the selected row when grouping is enabled', () => {
    render(
      <Grid
        storeOptions={{
          withGrouping: true,
          grouping: ['team'],
          tableOptions: { initialState: { expanded: true } },
        }}
      />
    );
    resetRenders();

    selectRow('b');

    expect(renders).toStrictEqual({ b: 1 });
  });

  it('re-renders only the rows that enter or leave the cell selection', () => {
    render(<Grid storeOptions={{ withCellSelection: true }} />);
    act(() => lastStore!.table.setFocusedCell('a', 'name'));
    resetRenders();

    act(() => lastStore!.table.moveCellSelection('down'));

    expect(renders).toStrictEqual({ a: 1, b: 1 });
    expect(document.querySelector('[data-row-id="b"] [data-column-id="name"]')).toHaveAttribute(
      'data-focused'
    );
  });

  it('clears the focus of a row whose cells are excluded from the selection', () => {
    render(<Grid storeOptions={{ withCellSelection: true }} />);
    const range = {
      anchorRowId: 'a',
      anchorColumnId: 'name',
      focusRowId: 'a',
      focusColumnId: 'name',
    };
    act(() => lastStore!.table.setFocusedCell('a', 'name'));
    act(() => lastStore!.table.selectCellRange(range, { mode: 'exclude' }));
    const cell = document.querySelector('[data-row-id="a"] [data-column-id="name"]');
    expect(cell).toHaveAttribute('data-focused');
    resetRenders();

    act(() => lastStore!.table.setFocusedCell('b', 'name'));

    expect(renders).toStrictEqual({ a: 1, b: 1 });
    expect(cell).not.toHaveAttribute('data-focused');
  });

  it('re-renders only the selected row when cell selection is enabled', () => {
    render(<Grid storeOptions={{ withCellSelection: true }} />);
    resetRenders();

    selectRow('b');

    expect(renders).toStrictEqual({ b: 1 });
  });

  it('does not re-render other rows while an editor value changes', async () => {
    render(<Grid storeOptions={{ editingMode: 'cell' }} />);
    act(() => lastStore!.table.getRow('b').startEditing('name'));
    resetRenders();

    await userEvent.type(screen.getByRole('textbox', { name: 'Name' }), 'by');

    expect(renders).toStrictEqual({});
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveValue('Bobby');
  });

  it('does not re-render rows while a column is being resized', () => {
    render(<Grid storeOptions={{ withColumnResizing: true }} />);
    resetRenders();

    act(() =>
      lastStore!.table.setColumnResizing({
        startOffset: 0,
        startSize: 150,
        deltaOffset: 20,
        deltaPercentage: 0.1,
        isResizingColumn: 'name',
        columnSizingStart: [['name', 150]],
      })
    );

    expect(renders).toStrictEqual({});
    expect(document.querySelector('th[data-column-id="name"]')).toHaveAttribute('data-resizing');
  });

  it('applies a selection predicate that changes identity', () => {
    const { rerender } = render(
      <Grid storeOptions={{ withGrouping: true, enableRowSelection: () => true }} />
    );
    expect(lastStore!.table.getRow('a').getCanSelect()).toBe(true);

    rerender(<Grid storeOptions={{ withGrouping: true, enableRowSelection: () => false }} />);

    expect(lastStore!.table.getRow('a').getCanSelect()).toBe(false);
  });
});

describe('@mantine/data-grid/row-memo-features virtual body', () => {
  let restoreViewport: () => void;

  beforeAll(() => {
    restoreViewport = mockVirtualViewport();
  });

  afterAll(() => {
    restoreViewport();
  });

  beforeEach(resetRenders);

  it('re-renders only the selected virtual row', () => {
    render(<Grid virtualize="rows" height={300} />);
    expect(document.querySelectorAll('[role="row"][data-row-id]')).toHaveLength(3);
    resetRenders();

    selectRow('b');

    expect(renders).toStrictEqual({ b: 1 });
    expect(document.querySelector('[role="row"][data-row-id="b"]')).toHaveAttribute(
      'data-selected'
    );
  });

  it('renders the latest expanded row content in a virtual row', () => {
    const { rerender } = render(
      <Grid
        virtualize="rows"
        height={300}
        storeOptions={{ withRowExpansion: true, expanded: { b: true } }}
        renderExpandedRow={() => <div>Loading</div>}
      />
    );
    expect(document.querySelector('[data-expanded-row]')).toHaveTextContent('Loading');

    rerender(
      <Grid
        virtualize="rows"
        height={300}
        storeOptions={{ withRowExpansion: true, expanded: { b: true } }}
        renderExpandedRow={({ row }) => <div>Details of {row.original.name}</div>}
      />
    );

    expect(document.querySelector('[data-expanded-row]')).toHaveTextContent('Details of Bob');
  });

  it('calls the latest row click handler from a virtual row that did not re-render', async () => {
    const first = jest.fn();
    const second = jest.fn();
    const { rerender } = render(<Grid virtualize="rows" height={300} onRowClick={first} />);
    rerender(<Grid virtualize="rows" height={300} onRowClick={second} />);

    await userEvent.click(screen.getByText('Alice'));

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });
});
