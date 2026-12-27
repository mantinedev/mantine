import { act } from 'react';
import { fireEvent } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import {
  DataGrid,
  DataGridColumnDef,
  DataGridProps,
  DataGridSelectionBarProps,
  DataGridStore,
  useDataGrid,
  UseDataGridOptions,
} from '../index';

interface Person {
  name: string;
  age: number;
}

const data: Person[] = Array.from({ length: 5 }, (_, index) => ({
  name: `Person ${index + 1}`,
  age: 20 + index,
}));

const columns: DataGridColumnDef<Person>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'age', header: 'Age' },
];

let lastStore: DataGridStore<Person> | null = null;

function Grid({
  storeOptions,
  barProps,
  withToolbar = true,
  ...props
}: Omit<DataGridProps<Person>, 'store' | 'columns' | 'data'> & {
  storeOptions?: Partial<UseDataGridOptions<Person>>;
  barProps?: DataGridSelectionBarProps;
  withToolbar?: boolean;
}) {
  const store = useDataGrid<Person>({
    data,
    columns,
    withRowSelection: true,
    withGlobalFilter: true,
    ...storeOptions,
  });
  lastStore = store;
  return (
    <DataGrid store={store} {...props}>
      {withToolbar && <DataGrid.Toolbar />}
      <DataGrid.SelectionBar {...barProps} />
      <DataGrid.Footer />
    </DataGrid>
  );
}

const q = (container: HTMLElement, selector: string) =>
  container.querySelector<HTMLElement>(`.mantine-DataGrid-${selector}`);

const select = (ids: string[]) =>
  act(() => lastStore!.table.setRowSelection(Object.fromEntries(ids.map((id) => [id, true]))));

const flushFrame = () =>
  act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));

async function activateClear(name = 'Clear selection', key = '{Enter}') {
  const button = screen.getByRole('button', { name });
  button.focus();
  expect(button).toHaveFocus();
  await userEvent.keyboard(key);
  await flushFrame();
  return button;
}

describe('@mantine/data-grid/DataGridSelectionBar', () => {
  it('renders nothing while the selection is empty', () => {
    const { container } = render(<Grid />);
    expect(q(container, 'selectionBar')).not.toBeInTheDocument();
    expect(q(container, 'toolbar')).not.toHaveAttribute('data-hidden');
    expect(q(container, 'root')).not.toHaveAttribute('data-selection-bar-visible');
  });

  it('swaps into the toolbar slot while rows are selected and keeps the toolbar mounted', () => {
    const { container } = render(<Grid />);
    select(['0', '2']);

    const root = q(container, 'root')!;
    const bar = q(container, 'selectionBar')!;
    expect(bar).toBeInTheDocument();
    expect(root.firstElementChild).toBe(bar);
    expect(root.children[1]).toBe(q(container, 'toolbar'));
    expect(q(container, 'toolbar')).toHaveAttribute('data-hidden');
    expect(root).toHaveAttribute('data-selection-bar-visible');
    expect(q(container, 'selectionBarCount')).toHaveTextContent('2 selected');
    expect(bar).not.toHaveAttribute('data-floating');
  });

  it('renders children between the count and the close button', () => {
    const { container } = render(
      <Grid barProps={{ children: <button type="button">Delete</button> }} />
    );
    select(['1']);
    const bar = q(container, 'selectionBar')!;
    const order = Array.from(bar.children).map((child) =>
      child.classList.contains('mantine-DataGrid-selectionBarCount')
        ? 'count'
        : child.classList.contains('mantine-DataGrid-selectionBarClose')
          ? 'close'
          : child.textContent
    );
    expect(order).toEqual(['count', 'Delete', 'close']);
  });

  it('clears the selection without focusing the grid on pointer activation', async () => {
    const { container } = render(<Grid />);
    select(['0', '1', '3']);
    await userEvent.click(screen.getByRole('button', { name: 'Clear selection' }));
    await flushFrame();
    expect(lastStore!.rowSelection).toEqual({});
    expect(q(container, 'selectionBar')).not.toBeInTheDocument();
    expect(q(container, 'toolbar')).not.toHaveAttribute('data-hidden');
    expect(screen.getByRole('checkbox', { name: 'Select all rows' })).not.toHaveFocus();
  });

  it.each([
    { action: 'Clear selection', key: '{Enter}', target: 'Select all rows' },
    { action: 'Clear members', key: ' ', target: 'Select members' },
  ])('returns focus to $target when $action disappears', async ({ action, key, target }) => {
    function SharedGrids() {
      const store = useDataGrid({ data, columns, withRowSelection: true });
      return (
        <>
          <DataGrid store={store}>
            <DataGrid.Toolbar />
            <DataGrid.SelectionBar />
          </DataGrid>
          <DataGrid
            store={store}
            virtualize="rows"
            height={200}
            labels={{ selectAll: 'Select members' }}
          >
            <DataGrid.SelectionBar floating withCloseButton={false}>
              <DataGrid.ClearSelection>Clear members</DataGrid.ClearSelection>
            </DataGrid.SelectionBar>
          </DataGrid>
        </>
      );
    }

    render(<SharedGrids />);
    const header = screen.getByRole('checkbox', { name: target });
    header.focus();
    await userEvent.keyboard(' ');
    expect(header).toBeChecked();

    const clear = await activateClear(action, key);
    expect(clear).not.toBeInTheDocument();
    expect(header).not.toBeChecked();
    expect(header).not.toBePartiallyChecked();
    expect(header).toHaveFocus();
  });

  it('skips disabled radios when there is no select-all control', async () => {
    render(
      <Grid
        storeOptions={{
          enableMultiRowSelection: false,
          enableRowSelection: (row) => row.id !== '0',
        }}
      />
    );
    select(['1']);
    await activateClear();
    const radios = screen.getAllByRole('radio', { name: 'Select row' });
    expect(radios[0]).toBeDisabled();
    expect(radios[1]).toHaveFocus();
  });

  it('returns focus to the list entry when there are no selection controls', async () => {
    render(<Grid listView selectOnRowClick />);
    select(['0']);
    await activateClear();
    expect(screen.getAllByRole('listitem')[0]).toHaveFocus();
  });

  it('keeps focus on the action when the controlled selection is retained', async () => {
    const onRowSelectionChange = jest.fn();
    render(<Grid storeOptions={{ rowSelection: { '0': true }, onRowSelectionChange }} />);
    const clear = await activateClear();
    expect(onRowSelectionChange).toHaveBeenCalledTimes(1);
    expect(clear).toHaveFocus();
  });

  it('returns focus when a controlled selection is cleared after the next frame', async () => {
    const onRowSelectionChange = jest.fn();
    const { rerender } = render(
      <Grid storeOptions={{ rowSelection: { '0': true }, onRowSelectionChange }} />
    );
    const clear = await activateClear();
    expect(clear).toHaveFocus();
    rerender(<Grid storeOptions={{ rowSelection: {}, onRowSelectionChange }} />);
    await flushFrame();
    expect(screen.getByRole('checkbox', { name: 'Select all rows' })).toHaveFocus();
  });

  it('cancels a pending clear handoff after leaving and returning to the button', async () => {
    const onRowSelectionChange = jest.fn();
    const { rerender } = render(
      <Grid storeOptions={{ rowSelection: { '0': true }, onRowSelectionChange }} />
    );
    const clear = await activateClear();
    screen.getByRole('checkbox', { name: 'Select all rows' }).focus();
    clear.focus();
    rerender(<Grid storeOptions={{ rowSelection: {}, onRowSelectionChange }} />);
    await flushFrame();
    expect(screen.getByRole('checkbox', { name: 'Select all rows' })).not.toHaveFocus();
  });

  it('respects focus moved by the custom clear action', async () => {
    const onClick = () =>
      queueMicrotask(() => screen.getByRole('button', { name: 'After' }).focus());
    render(
      <>
        <Grid
          barProps={{
            floating: true,
            withCloseButton: false,
            children: (
              <DataGrid.ClearSelection onClick={onClick}>Clear members</DataGrid.ClearSelection>
            ),
          }}
        />
        <button type="button">After</button>
      </>
    );
    select(['0']);
    const clear = await activateClear('Clear members', ' ');
    expect(clear).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
  });

  it.each([true, false])(
    'clears the Shift+click range anchor (withCloseButton=%s)',
    async (withCloseButton) => {
      const { container } = render(
        <Grid
          barProps={{ withCloseButton, children: !withCloseButton && <DataGrid.ClearSelection /> }}
        />
      );
      const checkboxOf = (id: string) =>
        container.querySelector<HTMLInputElement>(`tr[data-row-id="${id}"] input`)!;
      await userEvent.click(checkboxOf('0'));
      await userEvent.click(screen.getByRole('button', { name: 'Clear selection' }));
      fireEvent.click(checkboxOf('3'), { shiftKey: true });
      expect(lastStore!.rowSelection).toEqual({ 3: true });
    }
  );

  it('hides the close button with withCloseButton={false}', () => {
    render(<Grid barProps={{ withCloseButton: false }} />);
    select(['0']);
    expect(screen.queryByRole('button', { name: 'Clear selection' })).not.toBeInTheDocument();
  });

  it('composes closeButtonProps.onClick with the reset and supports label overrides', async () => {
    const onClick = jest.fn();
    render(
      <Grid
        barProps={{ closeButtonProps: { onClick } }}
        labels={{ selectionBarClear: 'Deselect', selectionBarSelected: '{count} rows picked' }}
      />
    );
    select(['0']);
    expect(screen.getByText('1 rows picked')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Deselect' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(lastStore!.rowSelection).toEqual({});
  });

  it('ignores false entries in the row selection state', () => {
    const { container } = render(<Grid />);
    act(() => lastStore!.table.setRowSelection({ '0': false, '1': false } as any));
    expect(q(container, 'selectionBar')).not.toBeInTheDocument();
    expect(q(container, 'toolbar')).not.toHaveAttribute('data-hidden');
    act(() => lastStore!.table.setRowSelection({ '0': false, '1': true } as any));
    expect(q(container, 'selectionBarCount')).toHaveTextContent('1 selected');
  });

  it('renders as the first child when there is no toolbar', () => {
    const { container } = render(<Grid withToolbar={false} />);
    select(['4']);
    expect(q(container, 'root')!.firstElementChild).toBe(q(container, 'selectionBar'));
  });

  it('keeps the toolbar visible and renders below the grid in floating mode', () => {
    const { container } = render(<Grid barProps={{ floating: true }} />);
    select(['0', '1']);
    const root = q(container, 'root')!;
    const bar = q(container, 'selectionBar')!;
    expect(bar).toHaveAttribute('data-floating');
    expect(root.lastElementChild).toBe(bar);
    expect(bar.previousElementSibling).toContainElement(q(container, 'footer'));
    expect(bar.previousElementSibling).toContainElement(q(container, 'toolbar'));
    expect(q(container, 'toolbar')).not.toHaveAttribute('data-hidden');
    expect(root).toHaveAttribute('data-selection-bar-visible');
  });

  it('keeps viewport actions inside the containing dialog', async () => {
    render(
      <div role="dialog">
        <Grid barProps={{ floating: true, floatingPosition: 'viewport' }} />
      </div>
    );
    select(['0']);
    const closeButton = screen.getByRole('button', { name: 'Clear selection' });
    expect(screen.getByRole('dialog')).toContainElement(closeButton);
    await userEvent.click(closeButton);
    expect(closeButton).not.toBeInTheDocument();
  });

  it('never renders for the virtual body either', () => {
    const { container } = render(<Grid virtualize="rows" height={200} />);
    expect(q(container, 'selectionBar')).not.toBeInTheDocument();
    select(['0']);
    expect(q(container, 'selectionBar')).toBeInTheDocument();
    expect(q(container, 'selectionBarCount')).toHaveTextContent('1 selected');
  });
});
