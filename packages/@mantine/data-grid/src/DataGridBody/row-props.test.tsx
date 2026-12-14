import { fireEvent } from '@testing-library/react';
import { render, screen } from '@mantine-tests/core';
import { DataGrid, DataGridProps } from '../DataGrid';
import { useDataGrid, UseDataGridOptions } from '../hooks';
import { mockVirtualViewport } from '../virtual-test-utils';

const data = [
  { id: 'a', name: 'Alice', team: 'Red' },
  { id: 'b', name: 'Bob', team: 'Red' },
];
type Person = (typeof data)[number];
const columns = [{ accessorKey: 'name' }, { accessorKey: 'team' }];

function Grid({
  options,
  ...props
}: DataGridProps<Person> & { options?: Partial<UseDataGridOptions<Person>> }) {
  const store = useDataGrid({ data, columns, getRowId: (row) => row.id, ...options });
  return <DataGrid store={store} {...props} />;
}

describe('@mantine/data-grid/getRowProps', () => {
  let restoreViewport: () => void;
  beforeEach(() => {
    restoreViewport = mockVirtualViewport();
  });
  afterEach(() => restoreViewport());

  const layouts = [
    { selector: 'tr', props: {} },
    { selector: 'virtualRow', props: { virtualize: 'rows', height: 300 } },
    { selector: 'listItem', props: { listView: true } },
  ] as const;

  describe.each(layouts)('$selector', ({ selector, props }) => {
    it('merges row styling, preserves row identity and forwards the context menu event', () => {
      const onMenu = jest.fn();
      const { container } = render(
        <Grid
          {...props}
          classNames={{ [selector]: 'shared-row' }}
          styles={{ [selector]: { color: 'red' } }}
          getRowProps={(row) =>
            row.id === 'b'
              ? {
                  className: 'custom-row',
                  style: { opacity: 0.6 },
                  'data-row-id': 'wrong',
                  'aria-label': row.original.name,
                  onContextMenu: (event) => {
                    event.preventDefault();
                    onMenu(row.original, event.currentTarget);
                  },
                }
              : undefined
          }
        />
      );
      const bob = screen.getByLabelText('Bob');
      expect(bob).toHaveClass('shared-row', 'custom-row', `mantine-DataGrid-${selector}`);
      expect(bob.style.color).toBe('red');
      expect(bob.style.opacity).toBe('0.6');
      expect(bob).toHaveAttribute('data-row-id', 'b');
      expect(container.querySelectorAll('.custom-row')).toHaveLength(1);
      expect(fireEvent.contextMenu(screen.getByText('Bob'))).toBe(false);
      expect(onMenu).toHaveBeenCalledWith(data[1], bob);
    });

    it('runs custom handlers alongside click selection and keyboard navigation', () => {
      const onClick = jest.fn();
      const onKeyDown = jest.fn();
      const onRowClick = jest.fn();
      const { container } = render(
        <Grid
          {...props}
          options={{ withRowSelection: true }}
          selectOnRowClick
          onRowClick={onRowClick}
          getRowProps={() => ({ onClick, onKeyDown })}
        />
      );
      const alice = container.querySelector<HTMLElement>('[data-row-id="a"]')!;
      fireEvent.click(alice);
      expect(alice).toHaveAttribute('data-selected');
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onRowClick).toHaveBeenCalledTimes(1);
      fireEvent.keyDown(alice, { key: 'ArrowDown' });
      expect(container.querySelector('[data-row-id="b"]')).toHaveFocus();
      expect(onKeyDown).toHaveBeenCalledTimes(1);
    });

    it('updates attributes and handlers when the getter changes', () => {
      const first = jest.fn();
      const second = jest.fn();
      const { rerender } = render(
        <Grid {...props} getRowProps={() => ({ title: 'before', onContextMenu: first })} />
      );
      rerender(<Grid {...props} getRowProps={() => ({ title: 'after', onContextMenu: second })} />);
      fireEvent.contextMenu(screen.getAllByTitle('after')[0]);
      expect(first).not.toHaveBeenCalled();
      expect(second).toHaveBeenCalledTimes(1);
      rerender(<Grid {...props} />);
      expect(screen.queryByTitle('after')).not.toBeInTheDocument();
    });

    it('skips group headers and expanded detail panels', () => {
      const onContextMenu = jest.fn();
      const { container } = render(
        <Grid
          {...props}
          options={{
            withGrouping: true,
            grouping: ['team'],
            withRowExpansion: true,
            expanded: true,
          }}
          renderExpandedRow={({ row }) => (
            <button type="button">Details {row.original.name}</button>
          )}
          getRowProps={(row) => ({
            'data-person': row.original.id,
            onContextMenu,
          })}
        />
      );
      expect(container.querySelectorAll('[data-person]')).toHaveLength(2);
      fireEvent.contextMenu(container.querySelector('[data-group-row]')!);
      fireEvent.contextMenu(screen.getByText('Details Alice'));
      expect(onContextMenu).not.toHaveBeenCalled();
    });
  });
});
