import { fireEvent, within } from '@testing-library/react';
import { createPortal } from 'react-dom';
import { PillsInput } from '@mantine/core';
import { render, screen } from '@mantine-tests/core';
import { DataGrid, DataGridProps } from '../DataGrid';
import { useDataGrid } from '../hooks';

const data = [{ name: 'Alice' }, { name: 'Bob' }];
type Person = (typeof data)[number];

function Grid({
  withCellSelection,
  ...props
}: DataGridProps<Person> & { withCellSelection?: boolean }) {
  const store = useDataGrid({
    data,
    columns: [
      { accessorKey: 'name' },
      {
        id: 'actions',
        cell: ({ row }) => (
          <>
            <button type="button">
              <span>Edit {row.original.name}</span>
            </button>
            <a href="#profile">Profile of {row.original.name}</a>
            <label>
              <input type="checkbox" />
              Notify {row.original.name}
            </label>
            <PillsInput>Tags for {row.original.name}</PillsInput>
            <span role="menuitem">Remove {row.original.name}</span>
            {createPortal(<div>Popover for {row.original.name}</div>, document.body)}
          </>
        ),
      },
    ],
    withRowSelection: true,
    withRowExpansion: true,
    withCellSelection,
  });

  return (
    <DataGrid
      store={store}
      selectOnRowClick
      expandOnRowClick
      renderExpandedRow={({ row }) => <div>Details for {row.original.name}</div>}
      {...props}
    />
  );
}

describe('@mantine/data-grid/row-click', () => {
  afterEach(() => document.getSelection()?.removeAllRanges());

  it.each([
    'Edit Alice',
    'Profile of Alice',
    'Notify Alice',
    'Tags for Alice',
    'Remove Alice',
    'Popover for Alice',
  ])('ignores clicks on "%s" for all row actions', (text) => {
    const onRowClick = jest.fn();
    render(<Grid onRowClick={onRowClick} />);
    fireEvent.click(screen.getByText(text));
    expect(onRowClick).not.toHaveBeenCalled();
    expect(screen.getByText('Alice').closest('tr')).not.toHaveAttribute('data-selected');
    expect(screen.queryByText('Details for Alice')).not.toBeInTheDocument();
  });

  it('ignores clicks that finish a text selection only in the affected row', () => {
    const onRowClick = jest.fn();
    render(<Grid onRowClick={onRowClick} />);
    const alice = screen.getByText('Alice');
    document.getSelection()!.selectAllChildren(alice);
    fireEvent.click(alice);
    expect(onRowClick).not.toHaveBeenCalled();
    expect(alice.closest('tr')).not.toHaveAttribute('data-selected');
    expect(screen.queryByText('Details for Alice')).not.toBeInTheDocument();

    const bob = screen.getByText('Bob');
    fireEvent.click(bob);
    expect(onRowClick).toHaveBeenCalledTimes(1);
    expect(bob.closest('tr')).toHaveAttribute('data-selected');
    expect(screen.getByText('Details for Bob')).toBeInTheDocument();
  });

  it.each(['shiftKey', 'ctrlKey', 'metaKey'])(
    'preserves row selection with %s when the browser also creates a selection',
    (modifier) => {
      render(<Grid />);
      fireEvent.click(screen.getByText('Alice'));
      const bob = screen.getByText('Bob');
      document.getSelection()!.selectAllChildren(bob);
      fireEvent.click(bob, { [modifier]: true });
      expect(screen.getByText('Alice').closest('tr')).toHaveAttribute('data-selected');
      expect(bob.closest('tr')).toHaveAttribute('data-selected');
    }
  );

  it('handles clicks in a grid rendered into an iframe', () => {
    const onRowClick = jest.fn();
    render(<iframe title="Grid" />);
    const body = (screen.getByTitle('Grid') as HTMLIFrameElement).contentDocument!.body;
    const { unmount } = render(createPortal(<Grid onRowClick={onRowClick} />, body));
    fireEvent.click(within(body).getByText('Edit Alice'));
    expect(onRowClick).not.toHaveBeenCalled();
    fireEvent.click(within(body).getByText('Alice'));
    unmount();
    expect(onRowClick).toHaveBeenCalledTimes(1);
  });

  it('handles clicks on focusable grid cells', () => {
    const onRowClick = jest.fn();
    render(<Grid withCellSelection onRowClick={onRowClick} />);
    const cell = screen.getByText('Alice');
    expect(cell).toHaveAttribute('tabindex');
    fireEvent.click(cell);
    expect(onRowClick).toHaveBeenCalledTimes(1);
  });

  it('allows all row actions on controls when filterRowClicks is disabled', () => {
    const onRowClick = jest.fn();
    render(<Grid onRowClick={onRowClick} filterRowClicks={false} />);
    fireEvent.click(screen.getByText('Edit Alice'));
    expect(onRowClick).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Alice').closest('tr')).toHaveAttribute('data-selected');
    expect(screen.getByText('Details for Alice')).toBeInTheDocument();
  });
});
