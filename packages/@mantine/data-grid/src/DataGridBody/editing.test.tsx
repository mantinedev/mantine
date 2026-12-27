import { act, useState } from 'react';
import { fireEvent } from '@testing-library/react';
import { Portal } from '@mantine/core';
import { render, screen } from '@mantine-tests/core';
import { DataGrid, DataGridProps } from '../DataGrid';
import { DataGridColumnDef } from '../DataGrid.types';
import { useDataGrid, UseDataGridOptions } from '../hooks';
import { mockVirtualViewport } from '../virtual-test-utils';

interface Person {
  id: string;
  name: string;
  age: number;
}

const columns: DataGridColumnDef<Person>[] = [
  { accessorKey: 'name', header: 'Name' },
  {
    accessorKey: 'age',
    header: 'Age',
    meta: { validate: (value) => (Number(value) < 0 ? 'Must be positive' : null) },
  },
  { accessorKey: 'id', header: 'Id', meta: { disableEditing: true } },
];

const data: Person[] = [
  { id: 'a', name: 'Alice', age: 30 },
  { id: 'b', name: 'Bob', age: 25 },
  { id: 'c', name: 'Charlie', age: 35 },
];

let lastStore: ReturnType<typeof useDataGrid<Person>> | null = null;

function Grid({
  storeOptions,
  ...props
}: Omit<DataGridProps<Person>, 'store'> & {
  storeOptions?: Partial<UseDataGridOptions<Person>>;
}) {
  const store = useDataGrid<Person>({
    data,
    columns,
    getRowId: (row) => row.id,
    editingMode: 'cell',
    ...storeOptions,
  });
  lastStore = store;
  return <DataGrid store={store} {...props} />;
}

const root = (container: HTMLElement) => container.querySelector('.mantine-DataGrid-root')!;
const rowsOf = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>('tbody tr[data-row-id]'));
const cellsOf = (container: HTMLElement, rowIndex: number) =>
  Array.from(rowsOf(container)[rowIndex].querySelectorAll<HTMLElement>('td'));
const virtualRowsOf = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>('[role="row"][data-row-id]'));
const editorsOf = (element: HTMLElement) =>
  Array.from(element.querySelectorAll<HTMLInputElement>('.mantine-DataGrid-editCell input'));
const flush = () => act(async () => {});
const flushFrame = () =>
  act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));

function createPendingSave() {
  let reject!: (error: Error) => void;
  const promise = new Promise<void>((_, rejectSave) => {
    reject = rejectSave;
  });
  return { onEditSave: jest.fn().mockReturnValueOnce(promise), reject };
}

function simulateDisabledEditorBlur(editor: HTMLInputElement) {
  expect(editor).toBeDisabled();
  act(() => {
    editor.disabled = false;
    editor.blur();
    editor.disabled = true;
    editor.setSelectionRange(0, 0);
  });
  expect(document.body).toHaveFocus();
}

describe('@mantine/data-grid/editing', () => {
  let restoreViewport: () => void;

  beforeEach(() => {
    restoreViewport = mockVirtualViewport();
  });

  afterEach(() => {
    restoreViewport();
  });

  describe('root attributes', () => {
    it('reflects the editing mode on the root', () => {
      const { container, rerender } = render(<Grid />);
      expect(root(container)).toHaveAttribute('data-editing-mode', 'cell');
      rerender(<Grid storeOptions={{ editingMode: 'row' }} />);
      expect(root(container)).toHaveAttribute('data-editing-mode', 'row');
      rerender(<Grid storeOptions={{ editingMode: undefined }} />);
      expect(root(container)).not.toHaveAttribute('data-editing-mode');
    });
  });

  describe('cell editing in the table body', () => {
    it.each(['cell', 'row'] as const)(
      'keeps a custom portal editor open and saves on leaving the row in a shared portal (%s)',
      async (editingMode) => {
        const onEditSave = jest.fn();
        render(
          <Portal>
            <Grid
              storeOptions={{
                editingMode,
                onEditSave,
                columns: [
                  {
                    accessorKey: 'name',
                    meta: {
                      editComponent: ({ value, onChange }) => (
                        <>
                          <input
                            aria-label="Draft"
                            value={String(value)}
                            onChange={(event) => onChange(event.currentTarget.value)}
                          />
                          <Portal>
                            <button type="button">Editor option</button>
                          </Portal>
                        </>
                      ),
                    },
                  },
                ],
              }}
            />
            <button type="button">Outside editor</button>
          </Portal>
        );
        act(() => lastStore!.table.startEditing('a', 'name'));
        fireEvent.change(screen.getByRole('textbox', { name: 'Draft' }), {
          target: { value: 'Alicia' },
        });
        const option = screen.getByRole('button', { name: 'Editor option' });
        fireEvent.mouseDown(option);
        await act(async () => option.focus());
        expect(onEditSave).not.toHaveBeenCalled();
        expect(option).toHaveFocus();
        const outside = screen.getByRole('button', { name: 'Outside editor' });
        fireEvent.mouseDown(outside);
        await act(async () => outside.focus());
        expect(onEditSave).toHaveBeenCalledTimes(1);
        expect(onEditSave).toHaveBeenCalledWith(
          expect.objectContaining({ newRow: { ...data[0], name: 'Alicia' } })
        );
        expect(outside).toHaveFocus();
      }
    );

    it('does not save an unmounted custom editor after focus leaves a shared portal', async () => {
      const onEditSave = jest.fn();
      const view = render(
        <Portal>
          <Grid
            storeOptions={{
              onEditSave,
              columns: [
                {
                  accessorKey: 'name',
                  meta: { editComponent: () => <input aria-label="Editor" /> },
                },
              ],
            }}
          />
          <button type="button">Leave</button>
        </Portal>
      );
      act(() => lastStore!.table.startEditing('a', 'name'));
      expect(screen.getByRole('textbox', { name: 'Editor' })).toHaveFocus();
      act(() => screen.getByRole('button', { name: 'Leave' }).focus());
      view.unmount();
      await flush();
      expect(onEditSave).not.toHaveBeenCalled();
    });

    it('starts on double click, renders the default editor and focuses it', () => {
      const { container } = render(<Grid />);
      const cell = cellsOf(container, 0)[0];
      fireEvent.doubleClick(cell);
      expect(cell).toHaveAttribute('data-editing');
      expect(rowsOf(container)[0]).toHaveAttribute('data-editing');
      const editor = editorsOf(cell)[0];
      expect(editor).toHaveValue('Alice');
      expect(editor).toHaveFocus();
      expect(lastStore!.editing).toEqual({ rowId: 'a', columnId: 'name', values: {} });
      expect(cellsOf(container, 0)[1]).not.toHaveAttribute('data-editing');
    });

    it('starts on single click with editTrigger: click', () => {
      const { container } = render(<Grid storeOptions={{ editTrigger: 'click' }} />);
      fireEvent.click(cellsOf(container, 0)[0]);
      expect(cellsOf(container, 0)[0]).toHaveAttribute('data-editing');
    });

    it('never starts on disabled, utility or actions cells', () => {
      const { container } = render(
        <Grid
          storeOptions={{
            withRowSelection: true,
            columns: [...columns, { id: 'actions', meta: { type: 'actions' }, cell: () => 'act' }],
          }}
        />
      );
      const cells = cellsOf(container, 0);
      fireEvent.doubleClick(cells[0]);
      expect(cells[0]).toHaveAttribute('data-utility', 'select');
      expect(lastStore!.editing).toBeNull();
      fireEvent.doubleClick(cells[3]);
      expect(lastStore!.editing).toBeNull();
      fireEvent.doubleClick(cells[4]);
      expect(cells[4]).toHaveAttribute('data-actions');
      expect(lastStore!.editing).toBeNull();
    });

    it('saves on Enter with the typed draft', () => {
      const onEditSave = jest.fn();
      const { container } = render(<Grid storeOptions={{ onEditSave }} />);
      fireEvent.doubleClick(cellsOf(container, 0)[0]);
      const editor = editorsOf(cellsOf(container, 0)[0])[0];
      fireEvent.change(editor, { target: { value: 'Alicia' } });
      expect(lastStore!.editing?.values).toEqual({ name: 'Alicia' });
      fireEvent.keyDown(editor, { key: 'Enter' });
      expect(onEditSave).toHaveBeenCalledWith(
        expect.objectContaining({ newRow: { id: 'a', name: 'Alicia', age: 30 } })
      );
      expect(lastStore!.editing).toBeNull();
      expect(cellsOf(container, 0)[0]).not.toHaveAttribute('data-editing');
      expect(editorsOf(cellsOf(container, 0)[0])).toHaveLength(0);
    });

    it('cancels on Escape and commits on blur', () => {
      const onEditSave = jest.fn();
      const onEditCancel = jest.fn();
      const { container } = render(<Grid storeOptions={{ onEditSave, onEditCancel }} />);
      fireEvent.doubleClick(cellsOf(container, 0)[0]);
      fireEvent.keyDown(editorsOf(cellsOf(container, 0)[0])[0], { key: 'Escape' });
      expect(onEditCancel).toHaveBeenCalled();
      expect(lastStore!.editing).toBeNull();

      fireEvent.doubleClick(cellsOf(container, 1)[1]);
      fireEvent.blur(editorsOf(cellsOf(container, 1)[1])[0]);
      expect(onEditSave).toHaveBeenCalledWith(expect.objectContaining({ oldRow: data[1] }));
      expect(lastStore!.editing).toBeNull();
    });

    it.each(['42', '-1'])('discards the draft %s when configured to cancel on blur', (value) => {
      const onEditSave = jest.fn();
      const onEditCancel = jest.fn();
      const { container } = render(
        <Grid storeOptions={{ cellEditOnBlur: 'cancel', onEditSave, onEditCancel }} />
      );
      const cell = cellsOf(container, 0)[1];
      fireEvent.doubleClick(cell);
      const editor = editorsOf(cell)[0];
      fireEvent.change(editor, { target: { value } });
      fireEvent.blur(editor);
      expect(cell).toHaveTextContent('30');
      expect(lastStore!.editing).toBeNull();
      expect(onEditCancel).toHaveBeenCalledTimes(1);
      expect(onEditSave).not.toHaveBeenCalled();
    });

    it('marks an invalid draft, shows the message and blocks the save', async () => {
      const onEditSave = jest.fn();
      const { container } = render(<Grid storeOptions={{ onEditSave }} />);
      fireEvent.doubleClick(cellsOf(container, 0)[1]);
      const cell = () => cellsOf(container, 0)[1];
      const editor = () => editorsOf(cell())[0];
      expect(cell()).not.toHaveAttribute('data-invalid');

      fireEvent.change(editor(), { target: { value: '-4' } });
      expect(cell()).toHaveAttribute('data-invalid');
      expect(cell()).toHaveAttribute('aria-invalid', 'true');
      expect(screen.getByText('Must be positive')).toBeInTheDocument();
      await flush();
      expect(editor()).toHaveAccessibleDescription('Must be positive');
      fireEvent.keyDown(editor(), { key: 'Enter' });
      expect(onEditSave).not.toHaveBeenCalled();
      expect(cell()).toHaveAttribute('data-editing');

      fireEvent.change(editor(), { target: { value: '4' } });
      expect(cell()).not.toHaveAttribute('data-invalid');
      await flush();
      expect(editor()).not.toHaveAccessibleDescription();
      fireEvent.keyDown(editor(), { key: 'Enter' });
      expect(onEditSave).toHaveBeenCalledWith(
        expect.objectContaining({ newRow: { id: 'a', name: 'Alice', age: '4' } })
      );
    });

    it('marks the row saving while the promise is pending and invalid after a rejection', async () => {
      const { onEditSave, reject } = createPendingSave();
      const onEditSaveError = jest.fn();
      const { container } = render(<Grid storeOptions={{ onEditSave, onEditSaveError }} />);
      fireEvent.doubleClick(cellsOf(container, 0)[0]);
      const editor = editorsOf(container)[0];
      fireEvent.change(editor, { target: { value: 'Al' } });
      fireEvent.keyDown(editor, { key: 'Enter' });

      expect(rowsOf(container)[0]).toHaveAttribute('data-saving');
      expect(rowsOf(container)[0]).toHaveAttribute('aria-busy', 'true');
      expect(editor).toBeDisabled();
      expect(cellsOf(container, 0)[0]).not.toHaveAttribute('data-saving');

      reject(new Error('nope'));
      await flush();
      expect(onEditSaveError).toHaveBeenCalled();
      expect(rowsOf(container)[0]).not.toHaveAttribute('data-saving');
      expect(cellsOf(container, 0)[0]).toHaveAttribute('data-editing');
      expect(cellsOf(container, 0)[0]).toHaveAttribute('data-invalid');
      expect(editor).toHaveValue('Al');
      expect(editor).toHaveAttribute('aria-invalid', 'true');
      expect(editor).not.toHaveAttribute('data-error');

      fireEvent.change(editor, { target: { value: 'Ali' } });
      expect(cellsOf(container, 0)[0]).not.toHaveAttribute('data-invalid');
      expect(editor).not.toHaveAttribute('aria-invalid', 'true');
    });

    it('renders a custom editComponent with the full payload', () => {
      const editComponent = jest.fn(({ value, onChange }: any) => (
        <input data-custom value={String(value)} onChange={(e) => onChange(e.target.value)} />
      ));
      const { container } = render(
        <Grid
          storeOptions={{
            columns: [{ accessorKey: 'name', header: 'Name', meta: { editComponent } }],
          }}
        />
      );
      fireEvent.doubleClick(cellsOf(container, 0)[0]);
      expect(editComponent).toHaveBeenLastCalledWith(
        expect.objectContaining({
          value: 'Alice',
          onChange: expect.any(Function),
          onSave: expect.any(Function),
          onCancel: expect.any(Function),
          error: undefined,
          cell: expect.objectContaining({ id: 'a_name' }),
        })
      );
      const custom = container.querySelector<HTMLInputElement>('[data-custom]')!;
      expect(custom).toHaveFocus();
      fireEvent.change(custom, { target: { value: 'Z' } });
      expect(lastStore!.editing?.values).toEqual({ name: 'Z' });
    });

    it('commits a custom editComponent when focus leaves the editor', () => {
      const onEditSave = jest.fn();
      const editComponent = ({ value, onChange }: any) => (
        <>
          <input data-custom value={String(value)} onChange={(e) => onChange(e.target.value)} />
          <button type="button" data-custom-button>
            Pick
          </button>
        </>
      );
      const { container } = render(
        <Grid
          storeOptions={{
            onEditSave,
            columns: [{ accessorKey: 'name', header: 'Name', meta: { editComponent } }],
          }}
        />
      );
      fireEvent.doubleClick(cellsOf(container, 0)[0]);
      const custom = container.querySelector<HTMLInputElement>('[data-custom]')!;
      fireEvent.change(custom, { target: { value: 'Z' } });

      fireEvent.blur(custom, {
        relatedTarget: container.querySelector('[data-custom-button]'),
      });
      expect(onEditSave).not.toHaveBeenCalled();
      expect(lastStore!.editing).not.toBeNull();

      fireEvent.blur(custom, { relatedTarget: cellsOf(container, 1)[0] });
      expect(onEditSave).toHaveBeenCalledWith(
        expect.objectContaining({ newRow: { ...data[0], name: 'Z' } })
      );
      expect(lastStore!.editing).toBeNull();
    });
    it('ignores startEditing for a hidden editable column', () => {
      render(
        <Grid storeOptions={{ withColumnVisibility: true, columnVisibility: { name: false } }} />
      );
      act(() => lastStore!.table.startEditing('a', 'name'));
      expect(lastStore!.editing).toBeNull();
    });
  });

  describe('row editing in the table body', () => {
    it('renders an editor in every editable cell and focuses the originating one', () => {
      const { container } = render(<Grid storeOptions={{ editingMode: 'row' }} />);
      fireEvent.doubleClick(cellsOf(container, 0)[1]);
      const cells = cellsOf(container, 0);
      expect(cells[0]).toHaveAttribute('data-editing');
      expect(cells[1]).toHaveAttribute('data-editing');
      expect(cells[2]).not.toHaveAttribute('data-editing');
      expect(editorsOf(rowsOf(container)[0])).toHaveLength(2);
      expect(editorsOf(cells[1])[0]).toHaveFocus();
    });

    it('focuses the first editable cell when started from the API', () => {
      const { container } = render(<Grid storeOptions={{ editingMode: 'row' }} />);
      act(() => lastStore!.table.startEditing('b'));
      expect(editorsOf(cellsOf(container, 1)[0])[0]).toHaveFocus();
    });

    it('focuses the first visible editable cell when started at a hidden column', () => {
      const { container } = render(
        <Grid
          storeOptions={{
            editingMode: 'row',
            withColumnVisibility: true,
            columnVisibility: { name: false },
          }}
        />
      );
      act(() => lastStore!.table.startEditing('b', 'name'));
      expect(lastStore!.editing).toEqual({ rowId: 'b', columnId: null, values: {} });
      expect(editorsOf(cellsOf(container, 1)[0])[0]).toHaveFocus();
    });

    it('walks the editors with Tab and wraps around', () => {
      const { container } = render(<Grid storeOptions={{ editingMode: 'row' }} />);
      act(() => lastStore!.table.startEditing('a'));
      const [first, second] = editorsOf(rowsOf(container)[0]);
      expect(first).toHaveFocus();
      fireEvent.keyDown(first, { key: 'Tab' });
      expect(second).toHaveFocus();
      fireEvent.keyDown(second, { key: 'Tab' });
      expect(first).toHaveFocus();
      fireEvent.keyDown(first, { key: 'Tab', shiftKey: true });
      expect(second).toHaveFocus();
    });

    it('commits on outside click but not on clicks inside the row or a portal', () => {
      const onEditSave = jest.fn();
      const { container } = render(<Grid storeOptions={{ editingMode: 'row', onEditSave }} />);
      act(() => lastStore!.table.startEditing('a'));
      fireEvent.mouseDown(cellsOf(container, 0)[2]);
      expect(onEditSave).not.toHaveBeenCalled();

      const portal = document.createElement('div');
      portal.setAttribute('data-portal', 'true');
      document.body.appendChild(portal);
      fireEvent.mouseDown(portal);
      expect(onEditSave).not.toHaveBeenCalled();
      portal.remove();

      fireEvent.mouseDown(cellsOf(container, 1)[0]);
      expect(onEditSave).toHaveBeenCalledTimes(1);
      expect(lastStore!.editing).toBeNull();
    });

    it('does not commit on mousedown on the grid scroll container or its scrollbars', () => {
      const onEditSave = jest.fn();
      const { container } = render(
        <Grid
          storeOptions={{ editingMode: 'row', onEditSave }}
          scrollAreaProps={{ type: 'always' }}
        />
      );
      act(() => lastStore!.table.startEditing('a'));
      const root = container.querySelector<HTMLElement>('.mantine-DataGrid-root')!;
      fireEvent.mouseDown(root.querySelector('[data-dg-scroll]')!);
      const scrollbar = root.querySelector<HTMLElement>('[data-mantine-scrollbar]')!;
      expect(scrollbar).not.toBeNull();
      fireEvent.mouseDown(scrollbar);
      fireEvent.mouseDown(scrollbar.firstElementChild ?? scrollbar);
      expect(onEditSave).not.toHaveBeenCalled();

      const foreign = document.createElement('div');
      foreign.setAttribute('data-mantine-scrollbar', 'true');
      document.body.appendChild(foreign);
      fireEvent.mouseDown(foreign);
      foreign.remove();
      expect(onEditSave).toHaveBeenCalledTimes(1);
    });

    it('does not commit on blur of a single editor', () => {
      const onEditSave = jest.fn();
      const { container } = render(<Grid storeOptions={{ editingMode: 'row', onEditSave }} />);
      act(() => lastStore!.table.startEditing('a'));
      fireEvent.blur(editorsOf(rowsOf(container)[0])[0]);
      expect(onEditSave).not.toHaveBeenCalled();
      expect(lastStore!.editing?.rowId).toBe('a');
    });

    it('follows the actions column contract', () => {
      const onEditSave = jest.fn();
      const { container } = render(
        <Grid
          storeOptions={{
            editingMode: 'row',
            onEditSave,
            columns: [
              ...columns,
              {
                id: 'actions',
                meta: { type: 'actions' },
                cell: ({ row }) =>
                  row.getIsEditing() ? (
                    <>
                      <button type="button" onClick={() => row.saveEditing()}>
                        Save
                      </button>
                      <button type="button" onClick={() => row.cancelEditing()}>
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button type="button" onClick={() => row.startEditing()}>
                      Edit
                    </button>
                  ),
              },
            ],
          }}
        />
      );
      fireEvent.click(screen.getAllByRole('button', { name: 'Edit' })[1]);
      expect(rowsOf(container)[1]).toHaveAttribute('data-editing');
      expect(editorsOf(rowsOf(container)[1])).toHaveLength(2);
      expect(cellsOf(container, 1)[3]).not.toHaveAttribute('data-editing');
      expect(screen.getAllByRole('button', { name: 'Edit' })).toHaveLength(2);

      const [firstEditor, secondEditor] = editorsOf(rowsOf(container)[1]);
      secondEditor.focus();
      fireEvent.keyDown(secondEditor, { key: 'Tab' });
      expect(firstEditor).toHaveFocus();

      fireEvent.change(firstEditor, { target: { value: 'Bobby' } });
      fireEvent.mouseDown(screen.getByRole('button', { name: 'Save' }));
      fireEvent.click(screen.getByRole('button', { name: 'Save' }));
      expect(onEditSave).toHaveBeenCalledTimes(1);
      expect(onEditSave).toHaveBeenCalledWith(
        expect.objectContaining({ newRow: { id: 'b', name: 'Bobby', age: 25 } })
      );
      expect(lastStore!.editing).toBeNull();
    });

    it('renders the floating edit actions in row mode only', () => {
      const onEditSave = jest.fn();
      const onEditCancel = jest.fn();
      const { container, rerender } = render(
        <Grid
          storeOptions={{ editingMode: 'row', onEditSave, onEditCancel }}
          withFloatingEditActions
          labels={{ saveRow: 'Keep', cancelRow: 'Drop' }}
        />
      );
      expect(container.querySelector('.mantine-DataGrid-editActions')).not.toBeInTheDocument();
      act(() => lastStore!.table.startEditing('a'));
      const actions = container.querySelector('.mantine-DataGrid-editActions')!;
      expect(actions).toBeInTheDocument();
      fireEvent.mouseDown(screen.getByRole('button', { name: 'Drop' }));
      expect(onEditSave).not.toHaveBeenCalled();
      fireEvent.click(screen.getByRole('button', { name: 'Drop' }));
      expect(onEditCancel).toHaveBeenCalled();
      expect(container.querySelector('.mantine-DataGrid-editActions')).not.toBeInTheDocument();

      act(() => lastStore!.table.startEditing('a'));
      fireEvent.click(screen.getByRole('button', { name: 'Keep' }));
      expect(onEditSave).toHaveBeenCalledTimes(1);

      rerender(<Grid storeOptions={{ editingMode: 'cell', onEditSave }} withFloatingEditActions />);
      act(() => lastStore!.table.startEditing('a', 'name'));
      expect(container.querySelector('.mantine-DataGrid-editActions')).not.toBeInTheDocument();
    });
    it('shows the floating edit actions again when the editing row mounts back', async () => {
      const { container } = render(
        <Grid
          storeOptions={{ editingMode: 'row', withGlobalFilter: true }}
          withFloatingEditActions
        />
      );
      act(() => lastStore!.table.startEditing('a'));
      const actions = () => container.querySelector('.mantine-DataGrid-editActions')!;
      expect(actions()).not.toHaveAttribute('data-hidden');

      act(() => lastStore!.table.setGlobalFilter('Bob'));
      await flushFrame();
      expect(lastStore!.editing?.rowId).toBe('a');
      expect(actions()).toHaveAttribute('data-hidden');

      act(() => lastStore!.table.setGlobalFilter(''));
      await flushFrame();
      expect(actions()).not.toHaveAttribute('data-hidden');
    });

    it('shows the floating edit actions again when the editing virtual row mounts back', async () => {
      const originalRect = HTMLElement.prototype.getBoundingClientRect;
      const rect = jest
        .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
        .mockImplementation(function (this: HTMLElement) {
          if (this.matches('[role="row"][data-row-id]')) {
            return {
              x: 0,
              y: 40,
              top: 40,
              left: 0,
              right: 100,
              bottom: 72,
              width: 100,
              height: 32,
            } as DOMRect;
          }
          return originalRect.call(this);
        });
      try {
        const { container } = render(
          <Grid
            storeOptions={{ editingMode: 'row', withGlobalFilter: true }}
            withFloatingEditActions
            virtualize="rows"
            height={300}
          />
        );
        act(() => lastStore!.table.startEditing('a'));
        const actions = () => container.querySelector('.mantine-DataGrid-editActions')!;
        expect(actions()).not.toHaveAttribute('data-hidden');

        act(() => lastStore!.table.setGlobalFilter('zzz'));
        await flushFrame();
        expect(actions()).toHaveAttribute('data-hidden');

        act(() => lastStore!.table.setGlobalFilter(''));
        await flushFrame();
        expect(actions()).not.toHaveAttribute('data-hidden');
      } finally {
        rect.mockRestore();
      }
    });

    it('coalesces floating edit actions measurements on scroll into one frame', async () => {
      render(<Grid storeOptions={{ editingMode: 'row' }} withFloatingEditActions />);
      act(() => lastStore!.table.startEditing('a'));
      await flushFrame();
      const rect = jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect');
      try {
        act(() => {
          for (let index = 0; index < 5; index += 1) {
            document.body.dispatchEvent(new Event('scroll'));
          }
        });
        expect(rect).not.toHaveBeenCalled();
        await flushFrame();
        expect(rect.mock.calls.length).toBeGreaterThan(0);
        expect(rect.mock.calls.length).toBeLessThanOrEqual(4);
      } finally {
        rect.mockRestore();
      }
    });

    it('observes only the row containers and the editing row style for floating edit actions', () => {
      const observe = jest.spyOn(MutationObserver.prototype, 'observe');
      try {
        const { container } = render(
          <Grid storeOptions={{ editingMode: 'row' }} withFloatingEditActions />
        );
        observe.mockClear();
        act(() => lastStore!.table.startEditing('a'));
        const table = container.querySelector('table')!;
        expect(observe.mock.calls.length).toBeGreaterThan(0);
        const editingRow = container.querySelector('tr[data-row-id="a"]');
        observe.mock.calls.forEach(([target, options]) => {
          if (target === editingRow) {
            expect(options).toEqual({ attributes: true, attributeFilter: ['style'] });
            return;
          }
          expect(options).toEqual({ childList: true });
          expect(target === table || target.parentElement === table).toBe(true);
        });
        expect(observe.mock.calls.map(([target]) => target)).toContain(
          container.querySelector('tbody')
        );
      } finally {
        observe.mockRestore();
      }
    });

    it('re-observes the row containers when the scroll container changes while editing', async () => {
      const observe = jest.spyOn(MutationObserver.prototype, 'observe');
      try {
        const { container, rerender } = render(
          <Grid
            storeOptions={{ editingMode: 'row', withGlobalFilter: true }}
            withFloatingEditActions
            withScrollArea
          />
        );
        act(() => lastStore!.table.startEditing('a'));
        const initialTable = container.querySelector('table')!;
        observe.mockClear();

        rerender(
          <Grid
            storeOptions={{ editingMode: 'row', withGlobalFilter: true }}
            withFloatingEditActions
            withScrollArea={false}
          />
        );
        const table = container.querySelector('table')!;
        expect(table).not.toBe(initialTable);
        expect(lastStore!.editing?.rowId).toBe('a');
        expect(observe.mock.calls.map(([target]) => target)).toContain(table);

        const actions = () => container.querySelector('.mantine-DataGrid-editActions')!;
        act(() => lastStore!.table.setGlobalFilter('Bob'));
        await flushFrame();
        expect(actions()).toHaveAttribute('data-hidden');
      } finally {
        observe.mockRestore();
      }
    });
  });

  describe('nested grid ownership', () => {
    let outerStore: ReturnType<typeof useDataGrid<Person>> | null = null;
    let innerStore: ReturnType<typeof useDataGrid<Person>> | null = null;

    function InnerGrid({ onEditSave }: { onEditSave: jest.Mock }) {
      innerStore = useDataGrid<Person>({
        data,
        columns,
        getRowId: (row) => row.id,
        editingMode: 'row',
        onEditSave,
      });
      return <DataGrid store={innerStore} withFloatingEditActions />;
    }

    function NestedGrids({
      onOuterSave,
      onInnerSave,
    }: {
      onOuterSave: jest.Mock;
      onInnerSave: jest.Mock;
    }) {
      outerStore = useDataGrid<Person>({
        data,
        columns,
        getRowId: (row) => row.id,
        editingMode: 'row',
        onEditSave: onOuterSave,
        withRowExpansion: true,
        withGlobalFilter: true,
        expanded: { c: true },
      });
      return (
        <DataGrid
          store={outerStore}
          withFloatingEditActions
          renderExpandedRow={() => <InnerGrid onEditSave={onInnerSave} />}
        />
      );
    }

    const outerRoot = (container: HTMLElement) =>
      container.querySelector<HTMLElement>('.mantine-DataGrid-root')!;
    const innerRoot = (container: HTMLElement) =>
      outerRoot(container).querySelector<HTMLElement>(
        '[data-expanded-row] .mantine-DataGrid-root'
      )!;
    const ownActions = (element: HTMLElement) =>
      Array.from(element.children).find((child) => child.hasAttribute('data-edit-actions'))!;

    it('hides the outer floating edit actions when only the nested grid renders the editing row id', async () => {
      const { container } = render(<NestedGrids onOuterSave={jest.fn()} onInnerSave={jest.fn()} />);
      act(() => {
        outerStore!.table.startEditing('a');
        innerStore!.table.startEditing('a');
      });
      await flushFrame();
      expect(ownActions(outerRoot(container))).not.toHaveAttribute('data-hidden');

      act(() => outerStore!.table.setGlobalFilter('Charlie'));
      await flushFrame();
      expect(outerStore!.editing?.rowId).toBe('a');
      expect(innerRoot(container).querySelector('[data-editing][data-row-id="a"]')).not.toBeNull();
      expect(ownActions(outerRoot(container))).toHaveAttribute('data-hidden');
    });

    it('commits the outer row on mousedown inside the nested editing row or nested actions', () => {
      const onOuterSave = jest.fn();
      const onInnerSave = jest.fn();
      const { container } = render(
        <NestedGrids onOuterSave={onOuterSave} onInnerSave={onInnerSave} />
      );

      act(() => {
        outerStore!.table.startEditing('a');
        innerStore!.table.startEditing('a');
      });
      const innerEditingRow = innerRoot(container).querySelector<HTMLElement>(
        '[data-editing][data-row-id="a"] td'
      )!;
      fireEvent.mouseDown(innerEditingRow);
      expect(onOuterSave).toHaveBeenCalledTimes(1);
      expect(onInnerSave).not.toHaveBeenCalled();

      act(() => outerStore!.table.startEditing('a'));
      fireEvent.mouseDown(ownActions(innerRoot(container)).querySelector('button')!);
      expect(onOuterSave).toHaveBeenCalledTimes(2);
      expect(onInnerSave).not.toHaveBeenCalled();

      act(() => outerStore!.table.startEditing('a'));
      const outerEditingCell = outerRoot(container).querySelector<HTMLElement>(
        ':scope [data-editing][data-row-id="a"] td'
      )!;
      expect(innerRoot(container).contains(outerEditingCell)).toBe(false);
      fireEvent.mouseDown(outerEditingCell);
      fireEvent.mouseDown(ownActions(outerRoot(container)).querySelector('button')!);
      expect(onOuterSave).toHaveBeenCalledTimes(2);
      expect(onInnerSave).toHaveBeenCalledTimes(1);
    });
  });

  describe('keyboard', () => {
    describe.each([
      { body: 'table', props: {}, getRows: rowsOf },
      { body: 'virtual', props: { virtualize: 'rows', height: 300 }, getRows: virtualRowsOf },
    ] as const)('rejected saves in the $body body', ({ props, getRows }) => {
      it('lets focus leave a rejected draft without resubmitting it and saves a correction on blur', async () => {
        const { onEditSave, reject } = createPendingSave();
        const { container } = render(
          <>
            <Grid {...props} storeOptions={{ onEditSave }} />
            <button type="button">Outside</button>
          </>
        );
        const outside = screen.getByRole('button', { name: 'Outside' });
        const row = getRows(container)[0];
        fireEvent.keyDown(row, { key: 'F2' });
        const editor = editorsOf(row)[0];
        fireEvent.change(editor, { target: { value: 'Alicia' } });
        fireEvent.keyDown(editor, { key: 'Enter' });
        simulateDisabledEditorBlur(editor);
        reject(new Error('Rejected'));
        await flush();
        expect(editor).toHaveFocus();

        act(() => outside.focus());
        expect(outside).toHaveFocus();
        expect(onEditSave).toHaveBeenCalledTimes(1);
        expect(editor).toBeEnabled();
        expect(editor).toHaveValue('Alicia');
        expect(editor).toHaveAttribute('aria-invalid', 'true');

        act(() => editor.focus());
        fireEvent.change(editor, { target: { value: 'Alison' } });
        act(() => outside.focus());
        expect(outside).toHaveFocus();
        expect(onEditSave).toHaveBeenCalledTimes(2);
        expect(onEditSave.mock.calls[1][0].newRow.name).toBe('Alison');
        expect(editor).not.toBeInTheDocument();
      });

      it.each([
        { editingMode: 'cell', draft: 'Alicia', end: 4, direction: 'backward' },
        { editingMode: 'row', draft: '42', end: 1, direction: 'none' },
      ] as const)(
        'preserves the submitting editor and its selection for a keyboard retry ($editingMode)',
        async ({ editingMode, draft, end, direction }) => {
          const { onEditSave, reject } = createPendingSave();
          const { container } = render(
            <Grid {...props} storeOptions={{ editingMode, onEditSave }} />
          );
          const row = getRows(container)[0];
          fireEvent.keyDown(row, { key: 'F2' });
          const [first, second] = editorsOf(row);
          if (editingMode === 'row') {
            fireEvent.keyDown(first, { key: 'Tab' });
          }
          const editor = editingMode === 'row' ? second : first;
          expect(editor).toHaveFocus();
          fireEvent.change(editor, { target: { value: draft } });
          editor.setSelectionRange(1, end, direction);
          fireEvent.keyDown(editor, { key: 'Enter' });
          simulateDisabledEditorBlur(editor);

          reject(new Error('Rejected'));
          await flush();
          expect(editor).toBeEnabled();
          expect(editor).toHaveFocus();
          expect(editor).toHaveValue(draft);
          expect(editor.selectionStart).toBe(1);
          expect(editor.selectionEnd).toBe(end);
          expect(editor.selectionDirection).toBe(direction);
          expect(editor.getAttribute('aria-invalid') === 'true').toBe(editingMode === 'cell');

          fireEvent.change(editor, { target: { value: `${draft}1` } });
          fireEvent.keyDown(editor, { key: 'Enter' });
          expect(onEditSave).toHaveBeenCalledTimes(2);
          expect(row).toHaveFocus();
        }
      );
    });

    it.each([
      { trigger: 'Enter', blurOutside: false },
      { trigger: 'Enter', blurOutside: true },
      { trigger: 'blur', blurOutside: true },
    ])(
      'does not reclaim focus after a rejected $trigger save (blur outside: $blurOutside)',
      async ({ trigger, blurOutside }) => {
        const { onEditSave, reject } = createPendingSave();
        const { container } = render(
          <>
            <Grid storeOptions={{ onEditSave }} />
            <button type="button">Outside</button>
          </>
        );
        const outside = screen.getByRole('button', { name: 'Outside' });
        fireEvent.keyDown(rowsOf(container)[0], { key: 'F2' });
        const editor = editorsOf(container)[0];
        fireEvent.change(editor, { target: { value: 'Alicia' } });
        if (trigger !== 'blur') {
          fireEvent.keyDown(editor, { key: 'Enter' });
          simulateDisabledEditorBlur(editor);
        }
        act(() => outside.focus());
        expect(outside).toHaveFocus();
        if (blurOutside) {
          outside.blur();
        }

        reject(new Error('Rejected'));
        await flush();
        expect(onEditSave).toHaveBeenCalledTimes(1);
        expect(blurOutside ? document.body : outside).toHaveFocus();
        expect(editor).toHaveAttribute('aria-invalid', 'true');
      }
    );

    it.each(['row', 'cell'] as const)(
      'focuses the first rendered editor after a covered cell (%s)',
      (editingMode) => {
        const { container } = render(
          <Grid
            storeOptions={{
              editingMode,
              data: [data[0], { ...data[1], name: data[0].name }],
              columns: [{ accessorKey: 'name', spanRows: true }, { accessorKey: 'age' }],
            }}
          />
        );
        const row = rowsOf(container)[1];
        expect(row.querySelector('[data-column-id="name"]')).toBeNull();
        fireEvent.keyDown(row, { key: 'F2' });
        expect(row.querySelector('[data-column-id="age"] input')).toHaveFocus();
        expect(lastStore!.editing?.columnId).toBe(editingMode === 'row' ? null : 'age');
      }
    );

    it('starts at a mounted cell after scrolling horizontally in a virtual grid', async () => {
      const { container } = render(
        <Grid
          virtualize="columns"
          height={300}
          storeOptions={{
            columns: Array.from({ length: 30 }, (_, index) => ({
              id: `c${index}`,
              accessorFn: (person) => person.name,
              size: 150,
            })),
          }}
        />
      );
      const scroller = container.querySelector<HTMLElement>('[data-dg-scroll]')!;
      await act(async () => {
        scroller.scrollLeft = 1500;
        fireEvent.scroll(scroller);
      });
      const row = virtualRowsOf(container)[0];
      expect(row.querySelector('[data-column-id="c0"]')).toBeNull();
      const first = row.querySelector<HTMLElement>('[data-column-id]')!;
      fireEvent.keyDown(row, { key: 'F2' });
      expect(first.querySelector('input')).toHaveFocus();
      expect(lastStore!.editing?.columnId).toBe(first.dataset.columnId);
    });

    it('starts editing with Enter and F2 on a focused row instead of the row click behaviour', () => {
      const onRowClick = jest.fn();
      const { container } = render(<Grid onRowClick={onRowClick} />);
      const row = rowsOf(container)[0];
      row.focus();
      fireEvent.keyDown(row, { key: 'Enter' });
      expect(onRowClick).not.toHaveBeenCalled();
      expect(lastStore!.editing).toEqual({ rowId: 'a', columnId: 'name', values: {} });
      expect(editorsOf(cellsOf(container, 0)[0])[0]).toHaveFocus();

      act(() => lastStore!.table.cancelEditing());
      rowsOf(container)[1].focus();
      fireEvent.keyDown(rowsOf(container)[1], { key: 'F2' });
      expect(lastStore!.editing?.rowId).toBe('b');
    });

    it('leaves Enter to the row click behaviour when the row is not editable', () => {
      const onRowClick = jest.fn();
      const { container } = render(
        <Grid
          onRowClick={onRowClick}
          storeOptions={{
            columns: [{ accessorKey: 'name', header: 'Name', meta: { disableEditing: true } }],
          }}
        />
      );
      fireEvent.keyDown(rowsOf(container)[0], { key: 'Enter' });
      expect(onRowClick).toHaveBeenCalled();
      expect(lastStore!.editing).toBeNull();
    });

    it('still toggles group rows with Enter', () => {
      const { container } = render(
        <Grid storeOptions={{ withGrouping: true, grouping: ['age'] }} />
      );
      const groupRow = container.querySelector<HTMLElement>('tr[data-group-row]')!;
      fireEvent.keyDown(groupRow, { key: 'Enter' });
      expect(groupRow).toHaveAttribute('aria-expanded', 'true');
      expect(lastStore!.editing).toBeNull();
    });

    it('starts editing the focused cell under cell selection', () => {
      const { container } = render(<Grid storeOptions={{ withCellSelection: true }} />);
      const cell = cellsOf(container, 1)[1];
      fireEvent.mouseDown(cell);
      fireEvent.keyDown(cell, { key: 'Enter' });
      expect(lastStore!.editing).toEqual({ rowId: 'b', columnId: 'age', values: {} });
      expect(editorsOf(cellsOf(container, 1)[1])[0]).toHaveFocus();
    });

    it.each([
      { body: 'table', props: {} },
      { body: 'virtual', props: { virtualize: 'rows', height: 300 } },
    ] as const)('moves right after saving new data in the $body body', async ({ body, props }) => {
      const editColumns = [columns[2], columns[0], columns[1]];

      function EditableGrid() {
        const [people, setPeople] = useState(data);
        return (
          <Grid
            {...props}
            storeOptions={{
              data: people,
              columns: editColumns,
              withCellSelection: true,
              onEditSave: ({ newRow }) =>
                setPeople((current) => current.map((row) => (row.id === newRow.id ? newRow : row))),
            }}
          />
        );
      }

      const { container } = render(<EditableGrid />);
      const cell = (column: string) =>
        container.querySelector<HTMLElement>(`[data-row-id="a"] [data-column-id="${column}"]`)!;
      await flush();
      act(() => cell('id').focus());
      fireEvent.keyDown(cell('id'), { key: 'ArrowRight' });
      expect(cell('name')).toHaveFocus();
      fireEvent.keyDown(cell('name'), { key: 'Enter' });
      const editor = editorsOf(cell('name'))[0];
      expect(editor).toHaveFocus();
      fireEvent.change(editor, { target: { value: 'Alicia' } });
      fireEvent.keyDown(editor, { key: 'Enter' });
      await flush();
      expect(cell('name')).toHaveTextContent('Alicia');
      expect(cell('name')).toHaveFocus();
      expect(lastStore!.getCellSelection()).toEqual([]);

      fireEvent.keyDown(cell('name'), { key: 'ArrowRight' });
      expect(cell('age')).toHaveFocus();
      expect(cell('age')).toHaveAttribute('data-focused');
      expect(cell('age')).toHaveAttribute('tabindex', '0');
      expect(lastStore!.table.getSelectedCellIds()).toEqual(['a_age']);
      expect(
        container.querySelectorAll('[data-row-id] [data-column-id][tabindex="0"]')
      ).toHaveLength(1);
      expect(cell('age')).toHaveAttribute('data-selected');
      expect(cell('age').getAttribute('aria-selected')).toBe(body === 'virtual' ? 'true' : null);
    });

    it('returns focus to the row or the cell when editing ends', () => {
      const { container, rerender } = render(<Grid />);
      const row = rowsOf(container)[1];
      row.focus();
      fireEvent.keyDown(row, { key: 'Enter' });
      expect(editorsOf(cellsOf(container, 1)[0])[0]).toHaveFocus();
      fireEvent.keyDown(editorsOf(cellsOf(container, 1)[0])[0], { key: 'Escape' });
      expect(rowsOf(container)[1]).toHaveFocus();

      rerender(<Grid storeOptions={{ withCellSelection: true }} />);
      const cell = cellsOf(container, 0)[1];
      fireEvent.mouseDown(cell);
      fireEvent.keyDown(cell, { key: 'F2' });
      expect(editorsOf(cellsOf(container, 0)[1])[0]).toHaveFocus();
      fireEvent.keyDown(editorsOf(cellsOf(container, 0)[1])[0], { key: 'Enter' });
      expect(cellsOf(container, 0)[1]).toHaveFocus();
    });

    it('does not pull focus back to the row when a blur to another element commits the cell edit', () => {
      const onEditSave = jest.fn();
      const { container } = render(
        <>
          <Grid storeOptions={{ onEditSave }} />
          <input data-testid="outside" />
        </>
      );
      fireEvent.doubleClick(cellsOf(container, 0)[0]);
      const editor = editorsOf(cellsOf(container, 0)[0])[0];
      expect(editor).toHaveFocus();
      fireEvent.change(editor, { target: { value: 'Alicia' } });
      fireEvent.blur(editor, { relatedTarget: screen.getByTestId('outside') });
      expect(onEditSave).toHaveBeenCalledTimes(1);
      expect(lastStore!.editing).toBeNull();
      expect(rowsOf(container)[0]).not.toHaveFocus();

      fireEvent.doubleClick(cellsOf(container, 0)[1]);
      fireEvent.blur(editorsOf(cellsOf(container, 0)[1])[0], {
        relatedTarget: rowsOf(container)[2],
      });
      expect(lastStore!.editing).toBeNull();
      expect(rowsOf(container)[0]).not.toHaveFocus();

      fireEvent.doubleClick(cellsOf(container, 1)[0]);
      fireEvent.blur(editorsOf(cellsOf(container, 1)[0])[0]);
      expect(lastStore!.editing).toBeNull();
      expect(rowsOf(container)[1]).toHaveFocus();

      fireEvent.doubleClick(cellsOf(container, 1)[0]);
      fireEvent.keyDown(editorsOf(cellsOf(container, 1)[0])[0], { key: 'Enter' });
      expect(rowsOf(container)[1]).toHaveFocus();
    });

    it('does not pull focus back to the edited cell when a click on another cell commits the edit under cell selection', () => {
      const { container } = render(<Grid storeOptions={{ withCellSelection: true }} />);
      fireEvent.doubleClick(cellsOf(container, 0)[0]);
      expect(editorsOf(cellsOf(container, 0)[0])[0]).toHaveFocus();
      fireEvent.blur(editorsOf(cellsOf(container, 0)[0])[0], {
        relatedTarget: cellsOf(container, 2)[1],
      });
      expect(lastStore!.editing).toBeNull();
      expect(cellsOf(container, 0)[0]).not.toHaveFocus();
    });

    it('restores focus to the row after an invalid blur commit when the editor is focused again', () => {
      const { container } = render(
        <>
          <Grid />
          <input data-testid="outside" />
        </>
      );
      fireEvent.doubleClick(cellsOf(container, 0)[1]);
      const editor = () => editorsOf(cellsOf(container, 0)[1])[0];
      fireEvent.change(editor(), { target: { value: '-1' } });
      fireEvent.blur(editor(), { relatedTarget: screen.getByTestId('outside') });
      expect(lastStore!.editing).not.toBeNull();
      fireEvent.focus(editor());
      fireEvent.keyDown(editor(), { key: 'Escape' });
      expect(lastStore!.editing).toBeNull();
      expect(rowsOf(container)[0]).toHaveFocus();
    });

    it('labels the default editor with the column label', () => {
      const { container } = render(<Grid />);
      fireEvent.doubleClick(cellsOf(container, 0)[1]);
      expect(editorsOf(cellsOf(container, 0)[1])[0]).toHaveAttribute('aria-label', 'Age');
    });

    it('never starts editing in the list view', () => {
      const onRowClick = jest.fn();
      const { container } = render(<Grid listView onRowClick={onRowClick} />);
      const item = container.querySelector<HTMLElement>('[data-row-id]')!;
      fireEvent.keyDown(item, { key: 'Enter' });
      expect(onRowClick).toHaveBeenCalled();
      expect(lastStore!.editing).toBeNull();
      act(() => lastStore!.table.startEditing('a', 'name'));
      expect(container.querySelector('.mantine-DataGrid-editCell')).not.toBeInTheDocument();
    });
  });

  describe('cell status', () => {
    const getCellStatus = ({ columnId, value }: any) =>
      columnId === 'age' && Number(value) > 30
        ? 'invalid'
        : columnId === 'name'
          ? 'dirty'
          : undefined;

    it('reflects getCellStatus on table body cells', () => {
      const { container } = render(<Grid storeOptions={{ getCellStatus }} />);
      expect(cellsOf(container, 0)[0]).toHaveAttribute('data-dirty');
      expect(cellsOf(container, 0)[1]).not.toHaveAttribute('data-invalid');
      expect(cellsOf(container, 2)[1]).toHaveAttribute('data-invalid');
      expect(cellsOf(container, 2)[2]).not.toHaveAttribute('data-dirty');
    });

    it('reflects getCellStatus on virtual body cells', () => {
      const { container } = render(
        <Grid storeOptions={{ getCellStatus }} virtualize="rows" height={300} />
      );
      const cells = virtualRowsOf(container)[2].querySelectorAll('[role="gridcell"]');
      expect(cells[0]).toHaveAttribute('data-dirty');
      expect(cells[1]).toHaveAttribute('data-invalid');
    });
  });

  describe('virtual body parity', () => {
    it('edits cells on double click with the same attributes and editor', () => {
      const onEditSave = jest.fn();
      const { container } = render(
        <Grid storeOptions={{ onEditSave }} virtualize="rows" height={300} />
      );
      const row = virtualRowsOf(container)[0];
      const cell = row.querySelectorAll<HTMLElement>('[role="gridcell"]')[0];
      fireEvent.doubleClick(cell);
      expect(cell).toHaveAttribute('data-editing');
      expect(row).toHaveAttribute('data-editing');
      const editor = editorsOf(cell)[0];
      expect(editor).toHaveFocus();
      fireEvent.change(editor, { target: { value: 'Alicia' } });
      fireEvent.keyDown(editor, { key: 'Enter' });
      expect(onEditSave).toHaveBeenCalledWith(
        expect.objectContaining({ newRow: { id: 'a', name: 'Alicia', age: 30 } })
      );
    });

    it('edits rows with saving and invalid attributes', async () => {
      const onEditSave = jest.fn(() => Promise.reject(new Error('x')));
      const { container } = render(
        <Grid
          storeOptions={{ editingMode: 'row', onEditSave, onEditSaveError: () => {} }}
          virtualize="rows"
          height={300}
        />
      );
      act(() => lastStore!.table.startEditing('b'));
      const row = () => virtualRowsOf(container)[1];
      expect(row()).toHaveAttribute('data-editing');
      expect(editorsOf(row())).toHaveLength(2);
      expect(editorsOf(row())[0]).toHaveFocus();
      act(() => {
        lastStore!.table.saveEditing();
      });
      expect(row()).toHaveAttribute('data-saving');
      expect(row()).toHaveAttribute('aria-busy', 'true');
      await flush();
      expect(row()).not.toHaveAttribute('data-saving');
      expect(row().querySelectorAll('[role="gridcell"]')[0]).toHaveAttribute('data-invalid');
    });

    it('starts editing with Enter on a focused virtual row', () => {
      const { container } = render(<Grid virtualize="rows" height={300} />);
      fireEvent.keyDown(virtualRowsOf(container)[0], { key: 'Enter' });
      expect(lastStore!.editing?.rowId).toBe('a');
    });
  });
});
