import { useState } from 'react';
import { act } from '@testing-library/react';
import { DirectionProvider, MantineProvider, Menu } from '@mantine/core';
import { render, screen, userEvent } from '@mantine-tests/core';
import { DataGrid, DataGridProps } from '../DataGrid';
import { createDataGridColumnHelper, DataGridColumnDef } from '../DataGrid.types';
import { DataGridStore, useDataGrid, UseDataGridOptions } from '../hooks';
import { mockVirtualViewport } from '../virtual-test-utils';

interface Person {
  name: string;
  age: number;
}

const helper = createDataGridColumnHelper<Person>();

const data: Person[] = [
  { name: 'Alice', age: 30 },
  { name: 'Bob', age: 25 },
];

const columns: DataGridColumnDef<Person>[] = [
  { accessorKey: 'name', header: 'Name', enableSorting: true },
  { accessorKey: 'age', header: 'Age', enableSorting: true },
  helper.display({ id: 'actions', meta: { type: 'actions' }, cell: () => null }),
];

let lastStore: DataGridStore<Person> | null = null;

function Grid({
  storeOptions,
  columns: columnsProp = columns,
  ...props
}: Omit<DataGridProps<Person>, 'store' | 'columns'> & {
  columns?: DataGridColumnDef<Person>[];
  storeOptions?: Partial<UseDataGridOptions<Person>>;
}) {
  const store = useDataGrid<Person>({ data, columns: columnsProp, ...storeOptions });
  lastStore = store;
  return <DataGrid store={store} withColumnMenu {...props} />;
}

function getMenuButtons() {
  return screen.queryAllByRole('button', { name: 'Column menu' });
}

async function hideColumn(index: number) {
  getMenuButtons()[index].focus();
  await userEvent.keyboard('{Enter}');
  const item = await screen.findByRole('menuitem', { name: 'Hide column' });
  item.focus();
  await userEvent.keyboard('{Enter}');
  await act(async () => {
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  });
}

describe('@mantine/data-grid/DataGridHeader column menu', () => {
  it('describes each menu and its trigger with the rendered column header', async () => {
    render(
      <Grid
        columns={[
          { accessorKey: 'name', header: () => <strong>Full name</strong>, enableSorting: true },
          { accessorKey: 'age', header: 'Age', enableSorting: false },
        ]}
        storeOptions={{ withSorting: true, withColumnVisibility: true }}
        labels={{ columnMenu: 'Options' }}
      />
    );
    const buttons = screen.getAllByRole('button', { name: 'Options' });
    expect(buttons[0]).toHaveAccessibleDescription('Full name');
    expect(buttons[1]).toHaveAccessibleDescription('Age');
    for (const button of buttons) {
      button.focus();
      await userEvent.keyboard('{Enter}');
      const menu = await screen.findByRole('menu', { name: 'Options' });
      expect(menu).toHaveAttribute('aria-describedby', button.getAttribute('aria-describedby'));
      await userEvent.keyboard('{Escape}');
    }
  });

  it('keeps a custom menu description instead of substituting the column header', async () => {
    render(
      <MantineProvider
        theme={{
          components: { MenuDropdown: { defaultProps: { 'aria-describedby': 'instructions' } } },
        }}
      >
        <div id="instructions">Choose a sort direction</div>
        <Grid storeOptions={{ withSorting: true }} />
      </MantineProvider>
    );
    await userEvent.click(getMenuButtons()[0]);
    expect(await screen.findByRole('menu')).toHaveAccessibleDescription('Choose a sort direction');
  });

  it('keeps the column context through unrelated dropdown defaults and yields to authored help', async () => {
    const view = (withHelp: boolean) => (
      <MantineProvider
        theme={{
          components: {
            MenuDropdown: { defaultProps: () => ({ p: 'sm' }) },
            PopoverDropdown: {
              defaultProps: () => (withHelp ? { 'aria-describedby': 'instructions' } : {}),
            },
          },
        }}
      >
        <div id="instructions">Choose a sort direction</div>
        <Grid storeOptions={{ withSorting: true }} />
      </MantineProvider>
    );
    const { rerender } = render(view(false));
    getMenuButtons()[0].focus();
    await userEvent.keyboard('{Enter}');
    const menu = await screen.findByRole('menu');
    expect(menu).toHaveAccessibleDescription('Name');
    rerender(view(true));
    expect(menu).toHaveAccessibleDescription('Choose a sort direction');
    rerender(view(false));
    expect(menu).toHaveAccessibleDescription('Name');
  });

  it('does not describe a menu with an ambiguous header id', async () => {
    render(
      <Grid
        storeOptions={{ withSorting: true }}
        attributes={{ headerLabel: { id: 'duplicate' } }}
      />
    );
    await userEvent.click(getMenuButtons()[1]);
    expect(await screen.findByRole('menu')).not.toHaveAttribute('aria-describedby');
  });

  it.each([0, 1])('focuses the remaining menu after hiding column %s with Enter', async (index) => {
    render(<Grid storeOptions={{ withColumnVisibility: true }} />);
    const buttons = getMenuButtons();
    await hideColumn(index);
    expect(buttons[index]).not.toBeInTheDocument();
    expect(getMenuButtons()).toHaveLength(1);
    expect(getMenuButtons()[0]).toHaveFocus();
  });

  it('prefers the following menu to the preceding one in a virtual grid', async () => {
    const restore = mockVirtualViewport();
    try {
      render(
        <Grid
          columns={[
            ...columns.slice(0, 2),
            { id: 'score', header: 'Score', accessorFn: (person) => person.age * 2 },
          ]}
          virtualize="rows"
          height={300}
          storeOptions={{ withColumnVisibility: true }}
        />
      );
      await hideColumn(1);
      expect(getMenuButtons()).toHaveLength(2);
      expect(getMenuButtons()[1]).toHaveFocus();
    } finally {
      restore();
    }
  });

  it('uses the row tab stop in the same grid when no column menus remain', async () => {
    const { container } = render(
      <>
        <Grid
          columns={[
            { accessorKey: 'name', header: 'Name' },
            { accessorKey: 'age', header: 'Age', meta: { disableColumnMenu: true } },
          ]}
          storeOptions={{ withColumnVisibility: true }}
        />
        <Grid storeOptions={{ withColumnVisibility: true }} />
      </>
    );
    await hideColumn(0);
    expect(container.querySelector('tr[data-row-id="0"]')).toHaveFocus();
  });

  it('keeps focus on the menu trigger when the controlled column stays visible', async () => {
    render(
      <Grid
        storeOptions={{
          withColumnVisibility: true,
          columnVisibility: {},
          onColumnVisibilityChange: () => {},
        }}
      />
    );
    await hideColumn(0);
    expect(getMenuButtons()).toHaveLength(2);
    expect(getMenuButtons()[0]).toHaveFocus();
  });

  it('returns focus when a controlled column is hidden after the menu closes', async () => {
    const options = { withColumnVisibility: true, onColumnVisibilityChange: jest.fn() };
    const { rerender } = render(<Grid storeOptions={{ ...options, columnVisibility: {} }} />);
    await hideColumn(0);
    expect(getMenuButtons()[0]).toHaveFocus();
    rerender(<Grid storeOptions={{ ...options, columnVisibility: { name: false } }} />);
    await act(async () => {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    });
    expect(getMenuButtons()).toHaveLength(1);
    expect(getMenuButtons()[0]).toHaveFocus();
  });

  it('respects an explicit focus redirect on column removal', async () => {
    function ControlledGrid() {
      const [columnVisibility, setColumnVisibility] = useState<Record<string, boolean>>({});
      return (
        <>
          <button type="button">Exit</button>
          <Grid
            storeOptions={{
              withColumnVisibility: true,
              columnVisibility,
              onColumnVisibilityChange: (value) => {
                setColumnVisibility(value);
                screen.getByRole('button', { name: 'Exit' }).focus();
              },
            }}
          />
        </>
      );
    }

    render(<ControlledGrid />);
    await hideColumn(0);
    expect(getMenuButtons()).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Exit' })).toHaveFocus();
  });

  it('does not move pointer focus to an unrelated column', async () => {
    render(<Grid storeOptions={{ withColumnVisibility: true }} />);
    await userEvent.click(getMenuButtons()[0]);
    await userEvent.click(screen.getByRole('menuitem', { name: 'Hide column' }));
    expect(getMenuButtons()).toHaveLength(1);
    expect(getMenuButtons()[0]).not.toHaveFocus();
  });

  it('renders a kebab in every data column header when withColumnMenu is set', () => {
    const { container } = render(<Grid storeOptions={{ withSorting: true }} />);
    expect(getMenuButtons()).toHaveLength(2);
    expect(container.querySelector('th[data-actions] button')).not.toBeInTheDocument();
    const th = container.querySelector('th[data-sortable]')!;
    expect(th.querySelector('.mantine-DataGrid-columnMenu')).toBeInTheDocument();
  });

  it('does not render a kebab without withColumnMenu', () => {
    render(<Grid storeOptions={{ withSorting: true }} withColumnMenu={false} />);
    expect(getMenuButtons()).toHaveLength(0);
  });

  it('respects meta.disableColumnMenu and skips utility columns', () => {
    const { container } = render(
      <Grid
        columns={[
          { accessorKey: 'name', header: 'Name', enableSorting: true },
          {
            accessorKey: 'age',
            header: 'Age',
            enableSorting: true,
            meta: { disableColumnMenu: true },
          },
        ]}
        storeOptions={{ withSorting: true, withRowSelection: true }}
      />
    );
    expect(getMenuButtons()).toHaveLength(1);
    expect(container.querySelector('th[data-utility] .mantine-DataGrid-columnMenu')).toBeNull();
  });

  it('renders no kebab when the menu would be empty', () => {
    render(
      <Grid
        columns={[
          { accessorKey: 'name', header: 'Name' },
          { accessorKey: 'age', header: 'Age' },
        ]}
      />
    );
    expect(getMenuButtons()).toHaveLength(0);
  });

  it('pins to the physical edge named in the RTL menu', async () => {
    const { container } = render(
      <DirectionProvider initialDirection="rtl" detectDirection={false}>
        <Grid storeOptions={{ withColumnPinning: true }} />
      </DirectionProvider>
    );
    const header = () => container.querySelector('th[data-column-id="name"]')!;
    await userEvent.click(header().querySelector('.mantine-DataGrid-columnMenu button')!);
    await userEvent.click(screen.getByRole('menuitem', { name: 'Pin to left' }));
    expect(header()).toHaveAttribute('data-pinned', 'end');
    await userEvent.click(header().querySelector('.mantine-DataGrid-columnMenu button')!);
    expect(screen.queryByRole('menuitem', { name: 'Pin to left' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('menuitem', { name: 'Pin to right' }));
    expect(header()).toHaveAttribute('data-pinned', 'start');
  });

  it('opens the menu without toggling sort and lists items per store flags', async () => {
    const { container } = render(
      <Grid
        storeOptions={{ withSorting: true, withColumnVisibility: true, withColumnResizing: true }}
      />
    );
    await userEvent.click(getMenuButtons()[0]);
    const menu = await screen.findByRole('menu');
    expect(menu).toHaveTextContent('Sort ascending');
    expect(menu).toHaveTextContent('Sort descending');
    expect(menu).toHaveTextContent('Hide column');
    expect(menu).toHaveTextContent('Reset column size');
    expect(menu).not.toHaveTextContent('Pin to left');
    expect(menu).not.toHaveTextContent('Move left');
    expect(container.querySelector('th[data-sort-asc]')).not.toBeInTheDocument();
    expect(getMenuButtons()[0]).toHaveAttribute('data-expanded');

    await userEvent.click(screen.getByRole('menuitem', { name: 'Sort ascending' }));
    expect(container.querySelector('th[data-sort-asc]')).toHaveTextContent('Name');
  });

  it('appends columnMenuItems after the built-in items', async () => {
    render(
      <Grid
        storeOptions={{ withSorting: true }}
        columnMenuItems={(column) => <Menu.Item>Custom for {column.id}</Menu.Item>}
      />
    );
    await userEvent.click(getMenuButtons()[1]);
    const menu = await screen.findByRole('menu');
    expect(menu).toHaveTextContent('Custom for age');
    const items = screen.getAllByRole('menuitem');
    expect(items[items.length - 1]).toHaveTextContent('Custom for age');
  });

  it('renders a kebab for columnMenuItems alone', () => {
    render(<Grid columnMenuItems={() => <Menu.Item>Custom</Menu.Item>} />);
    expect(getMenuButtons()).toHaveLength(2);
  });

  it('offers Move left / Move right under withColumnReorder', async () => {
    render(<Grid storeOptions={{ withColumnReorder: true }} />);
    await userEvent.click(getMenuButtons()[0]);
    await screen.findByRole('menu');
    expect(screen.getByRole('menuitem', { name: 'Move left' })).toHaveAttribute('data-disabled');
    const moveRight = screen.getByRole('menuitem', { name: 'Move right' });
    expect(moveRight).not.toHaveAttribute('data-disabled');
    await userEvent.click(moveRight);
    expect(lastStore!.columnOrder).toEqual(['age', 'name', 'actions']);
    getMenuButtons()[1].focus();
    await userEvent.keyboard('{Enter}');
    expect(await screen.findByRole('menu')).toHaveAccessibleDescription('Name');
  });

  it('hides Move left / Move right for grouped columns kept first', async () => {
    render(
      <Grid
        storeOptions={{
          withColumnReorder: true,
          withGrouping: true,
          withRowSelection: true,
          grouping: ['age'],
        }}
      />
    );
    await userEvent.click(getMenuButtons()[0]);
    await screen.findByRole('menu');
    expect(screen.queryByRole('menuitem', { name: 'Move left' })).not.toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: 'Move right' })).not.toBeInTheDocument();
  });

  it('uses the columnMenu label as the kebab aria-label', () => {
    render(<Grid storeOptions={{ withSorting: true }} labels={{ columnMenu: 'Options' }} />);
    expect(screen.getAllByRole('button', { name: 'Options' })).toHaveLength(2);
  });

  it('renders the kebab in the virtual header', () => {
    const { container } = render(
      <Grid storeOptions={{ withSorting: true }} virtualize="rows" height={200} />
    );
    expect(
      container.querySelectorAll('[role="columnheader"] .mantine-DataGrid-columnMenu')
    ).toHaveLength(2);
  });
});
