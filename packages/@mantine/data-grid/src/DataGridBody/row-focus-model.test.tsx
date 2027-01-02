import { act } from 'react';
import { fireEvent } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { render, screen, userEvent } from '@mantine-tests/core';
import { DataGrid, DataGridProps } from '../DataGrid';
import { useDataGrid, UseDataGridOptions } from '../hooks';
import { mockVirtualViewport } from '../virtual-test-utils';

const columns = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'age', header: 'Age' },
];

const data = [
  { id: 'a', name: 'Alice', age: 30 },
  { id: 'b', name: 'Bob', age: 25 },
  { id: 'c', name: 'Charlie', age: 35 },
  { id: 'd', name: 'Dana', age: 41 },
];

let lastStore: ReturnType<typeof useDataGrid> | null = null;

function Grid({
  storeOptions,
  ...props
}: Omit<DataGridProps<any>, 'store'> & {
  storeOptions?: Partial<UseDataGridOptions<any>>;
}) {
  const store = useDataGrid({ data, columns, getRowId: (row: any) => row.id, ...storeOptions });
  lastStore = store;
  return <DataGrid store={store} {...props} />;
}

const rowsOf = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>('tbody tr[data-row-id]'));
const virtualRowsOf = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>('[role="row"][data-row-id]'));
const listItemsOf = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>('[data-row-id]'));

describe('@mantine/data-grid/row-focus-model', () => {
  let restoreViewport: () => void;

  beforeEach(() => {
    restoreViewport = mockVirtualViewport();
  });

  afterEach(() => {
    restoreViewport();
  });

  describe('data-selected', () => {
    it('reflects row selection without withRowSelection in the table body', () => {
      const { container } = render(
        <Grid storeOptions={{ tableOptions: { enableRowSelection: true } }} />
      );
      act(() => lastStore!.table.setRowSelection({ b: true }));
      expect(rowsOf(container)[1]).toHaveAttribute('data-selected');
      expect(rowsOf(container)[0]).not.toHaveAttribute('data-selected');
    });

    it('reflects row selection in the virtual body', () => {
      const { container } = render(
        <Grid
          storeOptions={{ tableOptions: { enableRowSelection: true } }}
          virtualize="rows"
          height={300}
        />
      );
      act(() => lastStore!.table.setRowSelection({ b: true }));
      expect(virtualRowsOf(container)[1]).toHaveAttribute('data-selected');
    });

    it('reflects row selection in the list view', () => {
      const { container } = render(
        <Grid storeOptions={{ tableOptions: { enableRowSelection: true } }} listView />
      );
      act(() => lastStore!.table.setRowSelection({ b: true }));
      expect(listItemsOf(container)[1]).toHaveAttribute('data-selected');
    });

    it('never marks group rows as selected', () => {
      const { container } = render(
        <Grid storeOptions={{ withRowSelection: true, grouping: ['age'], expanded: true }} />
      );
      act(() => lastStore!.table.toggleAllRowsSelected(true));
      expect(container.querySelector('tr[data-group-row][data-selected]')).not.toBeInTheDocument();
      expect(container.querySelectorAll('tr[data-selected]').length).toBeGreaterThan(0);
    });
  });

  describe('row selection checkboxes', () => {
    it.each([undefined, 'rows'] as const)(
      'describes each checkbox with the displayed member (virtualize=%s)',
      async (virtualize) => {
        render(
          <Grid
            height={300}
            virtualize={virtualize}
            labels={{ selectRow: 'Choose member' }}
            storeOptions={{
              withRowSelection: true,
              withColumnVisibility: true,
              enableRowSelection: (row) => row.id !== 'b',
              columns: [
                { ...columns[0], cell: ({ row }) => <strong>Member {row.original.name}</strong> },
                columns[1],
              ],
            }}
          />
        );

        const checkboxes = screen.getAllByRole('checkbox', { name: 'Choose member' });
        expect(checkboxes).toHaveLength(data.length);
        expect(checkboxes[1]).toBeDisabled();
        checkboxes.forEach((checkbox, index) => {
          expect(checkbox).toHaveAccessibleDescription(`Member ${data[index].name}`);
        });
        const selectAll = screen.getByRole('checkbox', { name: 'Select all rows' });
        expect(selectAll).not.toHaveAttribute('aria-describedby');
        checkboxes[3].focus();
        await userEvent.keyboard(' ');
        expect(checkboxes[3]).toBeChecked();
        expect(selectAll).toBePartiallyChecked();
        act(() => lastStore!.table.getColumn('name')!.toggleVisibility(false));
        expect(checkboxes[3]).toHaveFocus();
        expect(checkboxes[3]).toHaveAccessibleDescription('41');
        act(() => lastStore!.table.getColumn('age')!.toggleVisibility(false));
        expect(checkboxes[3]).not.toHaveAttribute('aria-describedby');
      }
    );

    it('keeps a theme description and ignores undefined grid attributes', () => {
      const grid = (
        <Grid
          storeOptions={{ withRowSelection: true }}
          attributes={{ selectionCheckbox: { 'aria-describedby': undefined } }}
        />
      );
      const { rerender } = render(
        <MantineProvider
          theme={{ components: { Checkbox: { defaultProps: { 'aria-describedby': 'help' } } } }}
        >
          <span id="help">Choose members</span>
          {grid}
        </MantineProvider>
      );
      expect(
        screen.getAllByRole('checkbox', { name: 'Select row' })[0]
      ).toHaveAccessibleDescription('Choose members');
      rerender(grid);
      expect(
        screen.getAllByRole('checkbox', { name: 'Select row' })[0]
      ).toHaveAccessibleDescription('Alice');
    });

    it('respects descriptions supplied by the grid and the checkbox input slot', () => {
      const { rerender } = render(
        <Grid
          storeOptions={{ withRowSelection: true }}
          attributes={{ selectionCheckbox: { 'aria-description': 'Choose members' } }}
        />
      );
      expect(screen.getAllByRole('checkbox', { name: 'Select row' })[0]).not.toHaveAttribute(
        'aria-describedby'
      );

      rerender(
        <MantineProvider
          theme={{
            components: {
              Checkbox: { defaultProps: { attributes: { input: { 'aria-describedby': 'help' } } } },
            },
          }}
        >
          <span id="help">Choose members</span>
          <Grid storeOptions={{ withRowSelection: true }} />
        </MantineProvider>
      );
      expect(
        screen.getAllByRole('checkbox', { name: 'Select row' })[0]
      ).toHaveAccessibleDescription('Choose members');
    });
  });

  describe('single row selection', () => {
    const singleSelection = { withRowSelection: true, enableMultiRowSelection: false };

    it.each([undefined, 'rows'] as const)(
      'describes radios with their first visible data cell (virtualize=%s)',
      (virtualize) => {
        render(
          <Grid
            height={300}
            virtualize={virtualize}
            labels={{ selectRow: 'Choose member' }}
            storeOptions={{
              ...singleSelection,
              withRowNumbers: true,
              withColumnVisibility: true,
              enableRowSelection: (row) => row.id !== 'b',
              columns: [
                { ...columns[0], cell: ({ row }) => <strong>Member {row.original.name}</strong> },
                columns[1],
              ],
            }}
          />
        );

        const radios = screen.getAllByRole('radio', { name: 'Choose member' });
        expect(radios).toHaveLength(data.length);
        expect(radios[1]).toBeDisabled();
        radios.forEach((radio, index) => {
          expect(radio).toHaveAccessibleDescription(`Member ${data[index].name}`);
        });

        radios[2].focus();
        act(() => lastStore!.table.getColumn('name')!.toggleVisibility(false));
        expect(radios[2]).toHaveFocus();
        expect(radios[2]).toHaveAccessibleDescription('35');
        act(() => lastStore!.table.getColumn('age')!.toggleVisibility(false));
        expect(radios[2]).not.toHaveAttribute('aria-describedby');
      }
    );

    it('does not describe a radio with a cell covered by a row span', () => {
      render(
        <Grid
          storeOptions={{
            ...singleSelection,
            data: [data[0], { ...data[1], name: 'Alice' }],
            columns: [{ ...columns[0], spanRows: true }, columns[1]],
          }}
        />
      );
      const radios = screen.getAllByRole('radio');
      expect(radios[0]).toHaveAccessibleDescription('Alice');
      expect(radios[1]).not.toHaveAttribute('aria-describedby');
    });

    it('updates a pinned radio when its description leaves the column window', () => {
      const { container } = render(
        <Grid
          storeOptions={{
            ...singleSelection,
            withColumnPinning: true,
            columns: [...columns, { accessorKey: 'id', header: 'ID' }].map((column) => ({
              ...column,
              size: 500,
            })),
          }}
          height={300}
          virtualize="columns"
          virtualColumnConfig={{ overscan: 0 }}
        />
      );
      const viewport = container.querySelector<HTMLElement>('[data-dg-scroll]')!;
      const radio = screen.getAllByRole('radio')[0];
      radio.focus();
      expect(radio).toHaveAccessibleDescription('Alice');
      fireEvent.scroll(viewport, { target: { scrollLeft: 700 } });
      expect(screen.queryByText('Alice')).not.toBeInTheDocument();
      expect(radio).toHaveFocus();
      expect(radio).not.toHaveAttribute('aria-describedby');
      fireEvent.scroll(viewport, { target: { scrollLeft: 0 } });
      expect(radio).toHaveAccessibleDescription('Alice');
    });

    it('preserves descriptions on the radio input slot', () => {
      render(
        <MantineProvider
          theme={{
            components: {
              Radio: { defaultProps: { attributes: { radio: { title: 'Choose one member' } } } },
            },
          }}
        >
          <Grid storeOptions={singleSelection} />
        </MantineProvider>
      );
      expect(screen.getAllByRole('radio')[0]).toHaveAccessibleDescription('Choose one member');
    });

    it('distinguishes validation styling from an error description', () => {
      const view = (error: boolean | string) => (
        <MantineProvider theme={{ components: { Radio: { defaultProps: { error } } } }}>
          <Grid storeOptions={singleSelection} />
        </MantineProvider>
      );
      const { rerender } = render(view(true));
      const radio = screen.getAllByRole('radio')[0];
      expect(radio).toHaveAccessibleDescription('Alice');
      rerender(view('Selection unavailable'));
      expect(radio).toHaveAccessibleDescription('Selection unavailable');
    });

    it('keeps the row description when the radio name comes from an external label', () => {
      render(
        <>
          <span id="selection-label">Pick a member</span>
          <Grid
            storeOptions={singleSelection}
            attributes={{ selectionCheckbox: { 'aria-labelledby': 'selection-label' } }}
          />
        </>
      );
      const radios = screen.getAllByRole('radio', { name: 'Pick a member' });
      expect(radios[0]).toHaveAccessibleDescription('Alice');
      expect(radios[1]).toHaveAccessibleDescription('Bob');
    });

    it('keeps authored radio descriptions and does not reference an ambiguous cell id', () => {
      const { rerender } = render(<Grid storeOptions={singleSelection} />);
      expect(screen.getAllByRole('radio')[0]).toHaveAccessibleDescription('Alice');
      rerender(<Grid storeOptions={singleSelection} attributes={{ td: { id: 'duplicate' } }} />);
      expect(screen.getAllByRole('radio')[0]).not.toHaveAttribute('aria-describedby');
      rerender(
        <Grid
          storeOptions={singleSelection}
          attributes={{ selectionCheckbox: { 'aria-description': 'Only one member' } }}
        />
      );
      expect(screen.getAllByRole('radio')[0]).not.toHaveAttribute('aria-describedby');
      rerender(
        <MantineProvider
          theme={{
            components: { Radio: { defaultProps: () => ({ 'aria-describedby': 'help' }) } },
          }}
        >
          <div id="help">Choose one member</div>
          <Grid storeOptions={singleSelection} />
        </MantineProvider>
      );
      expect(screen.getAllByRole('radio')[0]).toHaveAccessibleDescription('Choose one member');
    });
  });

  describe('row focus model', () => {
    it('gives the first row tabindex 0 and the rest -1', () => {
      const { container } = render(<Grid />);
      const rows = rowsOf(container);
      expect(rows[0]).toHaveAttribute('tabindex', '0');
      expect(rows[1]).toHaveAttribute('tabindex', '-1');
      expect(container.querySelector('tbody td[tabindex]')).not.toBeInTheDocument();
    });

    it('moves focus with arrows, Home and End', async () => {
      const { container } = render(<Grid />);
      const rows = rowsOf(container);
      rows[0].focus();
      await userEvent.keyboard('{ArrowDown}');
      expect(rows[1]).toHaveFocus();
      await userEvent.keyboard('{End}');
      expect(rows[3]).toHaveFocus();
      await userEvent.keyboard('{ArrowUp}');
      expect(rows[2]).toHaveFocus();
      await userEvent.keyboard('{Home}');
      expect(rows[0]).toHaveFocus();
      await userEvent.keyboard('{Escape}');
      expect(rows[0]).not.toHaveFocus();
    });

    it('calls onRowClick and toggles expansion on Enter', async () => {
      const onRowClick = jest.fn();
      const { container } = render(
        <Grid
          storeOptions={{ withRowExpansion: true }}
          onRowClick={onRowClick}
          renderExpandedRow={({ row }) => <div>Details for {row.original.name}</div>}
        />
      );
      rowsOf(container)[0].focus();
      await userEvent.keyboard('{Enter}');
      expect(onRowClick).toHaveBeenCalledTimes(1);
      expect(onRowClick.mock.calls[0][0].id).toBe('a');
      expect(screen.getByText('Details for Alice')).toBeInTheDocument();
    });

    it('toggles and extends selection with Space and Shift+Space under selectOnRowClick', async () => {
      const { container } = render(
        <Grid storeOptions={{ withRowSelection: true }} selectOnRowClick />
      );
      const rows = rowsOf(container);
      rows[0].focus();
      await userEvent.keyboard(' ');
      expect(lastStore!.rowSelection).toEqual({ a: true });
      await userEvent.keyboard('{ArrowDown}{ArrowDown}');
      await userEvent.keyboard('{Shift>} {/Shift}');
      expect(lastStore!.rowSelection).toEqual({ a: true, b: true, c: true });
      await userEvent.keyboard(' ');
      expect(lastStore!.rowSelection).toEqual({ a: true, b: true });
    });

    it('selects only the target on Shift+click when the anchor is outside the row model', async () => {
      const { container } = render(
        <Grid storeOptions={{ withRowSelection: true, pageSize: 2 }} selectOnRowClick />
      );
      await userEvent.click(rowsOf(container)[0]);
      expect(lastStore!.rowSelection).toEqual({ a: true });
      act(() => lastStore!.table.setPageIndex(1));
      const rows = rowsOf(container);
      expect(rows[1]).toHaveAttribute('data-row-id', 'd');
      fireEvent.click(rows[1], { shiftKey: true });
      expect(lastStore!.rowSelection).toEqual({ a: true, d: true });
    });

    it('selects only the target on Shift+click and Shift+Space in single selection mode', async () => {
      const { container } = render(
        <Grid
          storeOptions={{ withRowSelection: true, enableMultiRowSelection: false }}
          selectOnRowClick
        />
      );
      await userEvent.click(rowsOf(container)[0]);
      expect(lastStore!.rowSelection).toEqual({ a: true });
      fireEvent.click(rowsOf(container)[2], { shiftKey: true });
      expect(lastStore!.rowSelection).toEqual({ c: true });
      rowsOf(container)[3].focus();
      await userEvent.keyboard('{Shift>} {/Shift}');
      expect(lastStore!.rowSelection).toEqual({ d: true });
    });

    it('extends the range from the last clicked row in display order', async () => {
      const { container } = render(
        <Grid
          storeOptions={{
            withRowSelection: true,
            columns: [
              { accessorKey: 'name', header: 'Name' },
              { accessorKey: 'age', header: 'Age', enableSorting: true },
            ],
            sorting: [{ id: 'age', desc: true }],
          }}
          selectOnRowClick
        />
      );
      const rowById = (id: string) =>
        container.querySelector<HTMLElement>(`tr[data-row-id="${id}"]`)!;
      expect(rowsOf(container).map((row) => row.dataset.rowId)).toEqual(['d', 'c', 'a', 'b']);
      fireEvent.click(rowById('d'), { ctrlKey: true });
      fireEvent.click(rowById('a'), { ctrlKey: true });
      fireEvent.click(rowById('b'), { shiftKey: true });
      expect(lastStore!.rowSelection).toEqual({ a: true, b: true, d: true });
    });

    it('extends the range over pinned rows in display order', async () => {
      const { container } = render(
        <Grid storeOptions={{ withRowSelection: true, withRowPinning: true }} selectOnRowClick />
      );
      act(() => lastStore!.table.getRow('d').pin('top'));
      const rowById = (id: string) =>
        container.querySelector<HTMLElement>(`tr[data-row-id="${id}"]`)!;
      fireEvent.click(rowById('d'));
      fireEvent.click(rowById('b'), { shiftKey: true });
      expect(lastStore!.rowSelection).toEqual({ a: true, b: true, d: true });
    });

    describe('selection checkbox anchor', () => {
      const checkboxOf = (container: HTMLElement, id: string) =>
        container.querySelector<HTMLInputElement>(`tr[data-row-id="${id}"] input`)!;
      const rowById = (container: HTMLElement, id: string) =>
        container.querySelector<HTMLElement>(`tr[data-row-id="${id}"]`)!;

      it('uses a checkbox toggle as the anchor of a later row Shift+click', () => {
        const { container } = render(
          <Grid storeOptions={{ withRowSelection: true }} selectOnRowClick />
        );
        fireEvent.click(rowById(container, 'd'));
        fireEvent.click(checkboxOf(container, 'b'));
        expect(lastStore!.rowSelection).toEqual({ b: true, d: true });
        fireEvent.click(rowById(container, 'a'), { shiftKey: true });
        expect(lastStore!.rowSelection).toEqual({ a: true, b: true, d: true });
      });

      it('ranges a checkbox Shift+click over display order with pinned rows', () => {
        const { container } = render(
          <Grid storeOptions={{ withRowSelection: true, withRowPinning: true }} />
        );
        act(() => lastStore!.table.getRow('d').pin('top'));
        fireEvent.click(checkboxOf(container, 'd'));
        fireEvent.click(checkboxOf(container, 'b'), { shiftKey: true });
        expect(lastStore!.rowSelection).toEqual({ a: true, b: true, d: true });
      });

      it('deselects the range when the Shift+clicked checkbox is unchecked', () => {
        const { container } = render(<Grid storeOptions={{ withRowSelection: true }} />);
        fireEvent.click(checkboxOf(container, 'a'));
        fireEvent.click(checkboxOf(container, 'd'), { shiftKey: true });
        expect(lastStore!.rowSelection).toEqual({ a: true, b: true, c: true, d: true });
        fireEvent.click(checkboxOf(container, 'b'));
        fireEvent.click(checkboxOf(container, 'c'), { shiftKey: true });
        expect(lastStore!.rowSelection).toEqual({ a: true, d: true });
      });

      it('does not range on a checkbox Shift+click in single selection mode', () => {
        const { container } = render(
          <Grid storeOptions={{ withRowSelection: true, enableMultiRowSelection: false }} />
        );
        fireEvent.click(checkboxOf(container, 'a'));
        fireEvent.click(checkboxOf(container, 'c'), { shiftKey: true });
        expect(lastStore!.rowSelection).toEqual({ c: true });
      });

      it('clears the anchor on select all', () => {
        const { container } = render(
          <Grid storeOptions={{ withRowSelection: true }} selectOnRowClick />
        );
        fireEvent.click(checkboxOf(container, 'a'));
        const selectAll = container.querySelector<HTMLInputElement>('thead input')!;
        fireEvent.click(selectAll);
        fireEvent.click(selectAll);
        expect(lastStore!.rowSelection).toEqual({});
        fireEvent.click(checkboxOf(container, 'd'), { shiftKey: true });
        expect(lastStore!.rowSelection).toEqual({ d: true });
      });
    });

    it('ignores Space without selectOnRowClick', async () => {
      const { container } = render(<Grid storeOptions={{ withRowSelection: true }} />);
      rowsOf(container)[0].focus();
      await userEvent.keyboard(' ');
      expect(lastStore!.rowSelection).toEqual({});
    });

    it('does not handle keys from controls inside the row', async () => {
      const { container } = render(
        <Grid storeOptions={{ withRowSelection: true }} selectOnRowClick />
      );
      const checkbox = container.querySelector('tbody input[type="checkbox"]') as HTMLElement;
      checkbox.focus();
      await userEvent.keyboard(' ');
      expect(lastStore!.rowSelection).toEqual({ a: true });
    });

    it('drops the row focus model under withCellSelection', () => {
      const { container } = render(<Grid storeOptions={{ withCellSelection: true }} />);
      expect(container.querySelector('tbody tr[tabindex]')).not.toBeInTheDocument();
      expect(container.querySelectorAll('tbody td[tabindex]').length).toBeGreaterThan(0);
      expect(container.querySelector('.mantine-DataGrid-root')).toHaveAttribute(
        'data-cell-selection'
      );
    });

    it('uses the same focus model and keys in the virtual body', async () => {
      const onRowClick = jest.fn();
      const { container } = render(
        <Grid
          storeOptions={{ withRowSelection: true }}
          selectOnRowClick
          onRowClick={onRowClick}
          virtualize="rows"
          height={300}
        />
      );
      const rows = virtualRowsOf(container);
      expect(rows[0]).toHaveAttribute('tabindex', '0');
      expect(rows[1]).toHaveAttribute('tabindex', '-1');
      expect(container.querySelector('[role="gridcell"][tabindex]')).not.toBeInTheDocument();
      rows[0].focus();
      await userEvent.keyboard('{ArrowDown}');
      expect(rows[1]).toHaveFocus();
      await userEvent.keyboard(' ');
      expect(lastStore!.rowSelection).toEqual({ b: true });
      await userEvent.keyboard('{Enter}');
      expect(onRowClick).toHaveBeenCalledTimes(1);
      await userEvent.click(rows[2]);
      expect(lastStore!.rowSelection).toEqual({ c: true });
    });

    it('exposes virtual row selection as the keyboard range changes and clears', async () => {
      const { container } = render(
        <Grid
          storeOptions={{ withRowSelection: true }}
          selectOnRowClick
          virtualize="rows"
          height={300}
        />
      );
      const rows = virtualRowsOf(container);
      const expectSelection = (selected: string[]) => {
        expect(rows).toHaveLength(4);
        rows.forEach((row) => {
          const checked = selected.includes(row.dataset.rowId!);
          expect(row).toHaveAttribute('aria-selected', String(checked));
          expect(row.querySelector('input[type="checkbox"]')).toHaveProperty('checked', checked);
        });
      };

      expect(screen.getByRole('grid')).toHaveAttribute('aria-multiselectable', 'true');
      expectSelection([]);
      rows[0].focus();
      await userEvent.keyboard(' ');
      expect(rows[0]).toHaveFocus();
      expectSelection(['a']);
      await userEvent.keyboard('{End}{Shift>} {/Shift}');
      expect(rows[3]).toHaveFocus();
      expectSelection(['a', 'b', 'c', 'd']);
      act(() => lastStore!.table.setRowSelection({}));
      expectSelection([]);
    });

    it('keeps selection exposed when a row predicate limits multi-selection', async () => {
      const { container } = render(
        <Grid
          storeOptions={{ withRowSelection: true, enableMultiRowSelection: () => false }}
          selectOnRowClick
          virtualize="rows"
          height={300}
        />
      );
      const rows = virtualRowsOf(container);
      rows[0].focus();
      await userEvent.keyboard(' {ArrowDown} ');
      expect(lastStore!.rowSelection).toEqual({ b: true });
      expect(rows[0]).toHaveAttribute('aria-selected', 'false');
      expect(rows[1]).toHaveAttribute('aria-selected', 'true');
      screen.getAllByRole('checkbox')[0].focus();
      await userEvent.keyboard(' ');
      expect(lastStore!.rowSelection).toEqual({ a: true, b: true, c: true, d: true });
      expect(screen.getByRole('grid')).toHaveAttribute('aria-multiselectable', 'true');
      rows.forEach((row) => expect(row).toHaveAttribute('aria-selected', 'true'));
    });

    it('exposes only committed selection on selectable rows in a single-select grid', async () => {
      const onRowSelectionChange = jest.fn();
      const grid = (rowSelection: UseDataGridOptions<any>['rowSelection']) => (
        <Grid
          storeOptions={{
            rowSelection,
            onRowSelectionChange,
            enableMultiRowSelection: false,
            enableRowSelection: (row) => row.id !== 'b',
          }}
          selectOnRowClick
          virtualize="rows"
          height={300}
        />
      );
      const { container, rerender } = render(grid({ c: true }));
      const rows = virtualRowsOf(container);
      expect(screen.getByRole('grid')).not.toHaveAttribute('aria-multiselectable');
      expect(rows[1]).not.toHaveAttribute('aria-selected');
      rows[0].focus();
      await userEvent.keyboard(' ');
      expect(onRowSelectionChange).toHaveBeenCalledTimes(1);
      expect(rows[0]).toHaveAttribute('aria-selected', 'false');
      expect(rows[2]).toHaveAttribute('aria-selected', 'true');
      rerender(grid({ a: true }));
      expect(rows[0]).toHaveFocus();
      expect(rows[0]).toHaveAttribute('aria-selected', 'true');
      expect(rows[2]).toHaveAttribute('aria-selected', 'false');
    });

    it('preserves authored selection attributes and removes row states in checkbox-only mode', () => {
      const props = {
        storeOptions: { withRowSelection: true },
        virtualize: 'rows' as const,
        height: 300,
      };
      const { container, rerender } = render(
        <Grid
          {...props}
          selectOnRowClick
          attributes={{ virtualGrid: { 'aria-multiselectable': false } }}
          getRowProps={(row) => (row.id === 'a' ? { 'aria-selected': true } : undefined)}
        />
      );
      const rows = virtualRowsOf(container);
      expect(screen.getByRole('grid')).toHaveAttribute('aria-multiselectable', 'false');
      expect(rows[0]).toHaveAttribute('aria-selected', 'true');
      expect(rows[1]).toHaveAttribute('aria-selected', 'false');
      rerender(<Grid {...props} />);
      expect(screen.getByRole('grid')).not.toHaveAttribute('aria-multiselectable');
      expect(container.querySelector('[data-row-id][aria-selected]')).not.toBeInTheDocument();
    });

    it('uses the row focus model in the list view', async () => {
      const { container } = render(<Grid storeOptions={{ withRowSelection: true }} listView />);
      const items = listItemsOf(container);
      expect(items[0]).toHaveAttribute('tabindex', '0');
      expect(items[1]).toHaveAttribute('tabindex', '-1');
      items[0].focus();
      await userEvent.keyboard('{ArrowDown}');
      expect(items[1]).toHaveFocus();
    });

    describe('nested grid in an expanded panel', () => {
      const innerData = [
        { id: 'x', name: 'Xavier', age: 1 },
        { id: 'y', name: 'Yara', age: 2 },
      ];

      function InnerGrid(props: Partial<DataGridProps<any>>) {
        const store = useDataGrid({ data: innerData, columns, getRowId: (row: any) => row.id });
        return <DataGrid store={store} {...props} />;
      }

      const layouts: [string, Partial<DataGridProps<any>>][] = [
        ['table', {}],
        ['virtual', { virtualize: 'rows', height: 300 }],
        ['list view', { listView: true }],
      ];

      it.each(layouts)('skips the nested grid rows in the %s body', async (_, props) => {
        const { container } = render(
          <Grid
            storeOptions={{ withRowExpansion: true }}
            renderExpandedRow={() => <InnerGrid {...props} />}
            {...props}
          />
        );
        act(() => lastStore!.table.setExpanded({ a: true }));
        const rowById = (id: string) =>
          container.querySelector<HTMLElement>(`[data-row-id="${id}"]`)!;
        const nestedRow = rowById('x');
        expect(nestedRow).toBeInTheDocument();

        rowById('a').focus();
        await userEvent.keyboard('{ArrowDown}');
        expect(rowById('b')).toHaveFocus();
        await userEvent.keyboard('{End}');
        expect(rowById('d')).toHaveFocus();

        nestedRow.focus();
        await userEvent.keyboard('{ArrowDown}');
        expect(rowById('y')).toHaveFocus();
        await userEvent.keyboard('{ArrowDown}');
        expect(rowById('y')).toHaveFocus();
      });
    });
  });
});
