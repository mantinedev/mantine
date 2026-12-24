import { act } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { DataGrid, DataGridProps } from '../DataGrid';
import { DataGridColumnDef } from '../DataGrid.types';
import { useDataGrid, UseDataGridOptions } from '../hooks';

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
  data = people,
  storeOptions,
  ...props
}: Omit<DataGridProps<Person>, 'store' | 'data'> & {
  data?: Person[];
  storeOptions?: Partial<UseDataGridOptions<Person>>;
}) {
  const store = useDataGrid<Person>({
    data,
    columns,
    getRowId: (row) => row.id,
    ...storeOptions,
  });
  lastStore = store;
  return <DataGrid store={store} {...props} />;
}

function getRow(id: string) {
  return document.querySelector<HTMLElement>(`tr[data-row-id="${id}"]`)!;
}

function resetRenders() {
  Object.keys(renders).forEach((key) => delete renders[key]);
}

describe('@mantine/data-grid/row-memo', () => {
  beforeEach(resetRenders);

  it('re-renders only the row whose selection changed', () => {
    render(<Grid storeOptions={{ withRowSelection: true }} />);
    resetRenders();

    act(() => lastStore!.table.getRow('b').toggleSelected(true));

    expect(renders).toStrictEqual({ b: 1 });
    expect(getRow('b')).toHaveAttribute('data-selected');
    expect(getRow('a')).not.toHaveAttribute('data-selected');
  });

  it('does not re-render rows of other groups when a group is collapsed', async () => {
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

    await userEvent.click(getRow('team:Red'));

    expect(getRow('a')).toBeNull();
    expect(renders).toStrictEqual({});
    expect(getRow('c')).toHaveAttribute('data-row-index', '2');
  });

  it('shows changed row data', () => {
    const { rerender } = render(<Grid />);

    rerender(<Grid data={[people[0], { ...people[1], name: 'Robert' }, people[2]]} />);

    expect(screen.getByText('Robert')).toBeInTheDocument();
    expect(screen.queryByText('Bob')).not.toBeInTheDocument();
  });

  it('re-renders every row when the visible columns change', () => {
    render(<Grid storeOptions={{ withColumnVisibility: true }} />);

    act(() => lastStore!.table.getColumn('team')!.toggleVisibility(false));

    expect(screen.queryByText('Blue')).not.toBeInTheDocument();
    expect(getRow('a').querySelectorAll('td')).toHaveLength(1);
  });

  it('updates selection controls when the selection mode changes', () => {
    const { rerender } = render(<Grid storeOptions={{ withRowSelection: true }} />);
    expect(screen.queryAllByRole('radio')).toHaveLength(0);

    rerender(
      <Grid
        storeOptions={{
          withRowSelection: true,
          tableOptions: { enableMultiRowSelection: false },
        }}
      />
    );

    expect(screen.getAllByRole('radio')).toHaveLength(3);
  });

  it('calls the latest row click handler from a row that did not re-render', async () => {
    const first = jest.fn();
    const second = jest.fn();
    const { rerender } = render(<Grid onRowClick={first} />);
    rerender(<Grid onRowClick={second} />);

    await userEvent.click(screen.getByText('Alice'));

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });
});
