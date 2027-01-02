import { fireEvent } from '@testing-library/react';
import { DirectionProvider } from '@mantine/core';
import { render } from '@mantine-tests/core';
import { DataGrid, DataGridProps } from '../DataGrid';
import { DataGridColumnDef } from '../DataGrid.types';
import { DataGridStore, useDataGrid, UseDataGridOptions } from '../hooks';

if (typeof PointerEvent === 'undefined') {
  (global as any).PointerEvent = class PointerEvent extends MouseEvent {
    pointerId: number;

    pointerType: string;

    constructor(type: string, init: PointerEventInit & { pointerId?: number } = {}) {
      super(type, init);
      this.pointerId = init.pointerId ?? 0;
      this.pointerType = init.pointerType ?? '';
    }
  };
}

interface Person {
  name: string;
  age: number;
  city: string;
  country: string;
}

const data: Person[] = [
  { name: 'Alice', age: 30, city: 'Paris', country: 'France' },
  { name: 'Bob', age: 25, city: 'Berlin', country: 'Germany' },
];

const columns: DataGridColumnDef<Person>[] = [
  { accessorKey: 'name', header: 'Name', size: 100 },
  { accessorKey: 'age', header: 'Age', enableResizing: false },
  { accessorKey: 'city', header: 'City' },
  { accessorKey: 'country', header: 'Country' },
];

let lastStore: DataGridStore<Person> | null = null;

function Grid({
  storeOptions,
  ...props
}: Omit<DataGridProps<Person>, 'store'> & { storeOptions?: Partial<UseDataGridOptions<Person>> }) {
  const store = useDataGrid<Person>({ data, columns, withColumnResizing: true, ...storeOptions });
  lastStore = store;
  return <DataGrid store={store} {...props} />;
}

const HANDLE = '.mantine-DataGrid-resizeHandle';
const GUIDE = '.mantine-DataGrid-resizeGuide';

describe('@mantine/data-grid/DataGridHeader column resize', () => {
  it('renders one handle per resizable boundary', () => {
    const { container } = render(<Grid />);
    const headers = container.querySelectorAll('thead th');
    expect(headers[0].querySelector(HANDLE)).toBeInTheDocument();
    expect(headers[1].querySelector(HANDLE)).not.toBeInTheDocument();
    expect(headers[2].querySelector(HANDLE)).toBeInTheDocument();
    expect(headers[3].querySelector(HANDLE)).not.toBeInTheDocument();
  });

  it('renders the same handles in the virtual header', () => {
    const { container } = render(<Grid virtualize="rows" height={200} />);
    const headers = container.querySelectorAll('[role="columnheader"]');
    expect(headers[0].querySelector(HANDLE)).toBeInTheDocument();
    expect(headers[1].querySelector(HANDLE)).not.toBeInTheDocument();
    expect(headers[2].querySelector(HANDLE)).toBeInTheDocument();
    expect(headers[3].querySelector(HANDLE)).not.toBeInTheDocument();
  });

  it('renders a handle on the last column when enabled', () => {
    const { container } = render(<Grid withLastColumnResizing />);
    expect(container.querySelectorAll('thead th')[3].querySelector(HANDLE)).toBeInTheDocument();
  });

  it('keeps the last column sized and leaves a zero-width fill column', () => {
    const { container } = render(<Grid withLastColumnResizing />);
    expect(container.querySelectorAll('colgroup col')).toHaveLength(5);
    expect(container.querySelector('colgroup col:last-child')).not.toHaveAttribute('style');
    expect(container.querySelectorAll('thead th')[3]).toHaveStyle({ width: '150px' });
  });

  it('does not add a fill column when resizing is disabled', () => {
    const { container } = render(
      <Grid storeOptions={{ withColumnResizing: false }} withLastColumnResizing />
    );
    expect(container.querySelector('colgroup')).not.toBeInTheDocument();
    expect(container.querySelector(HANDLE)).not.toBeInTheDocument();
  });

  it('renders a handle on the last virtual column when enabled', () => {
    const { container } = render(<Grid virtualize="rows" height={200} withLastColumnResizing />);
    expect(
      container.querySelectorAll('[role="columnheader"]')[3].querySelector(HANDLE)
    ).toBeInTheDocument();
  });

  it('keeps the configured width of a column pinned ahead of the fill column', () => {
    const { container } = render(
      <Grid storeOptions={{ columnPinning: { start: ['country'], end: [] } }} />
    );
    const headers = container.querySelectorAll<HTMLTableCellElement>('thead th');
    expect(headers[0]).toHaveAttribute('data-column-id', 'country');
    expect(headers[0].style.width).toBe('150px');
    expect(headers[3]).toHaveAttribute('data-column-id', 'city');
    expect(headers[3].style.width).toBe('');
  });

  it('resizes the last column with the opt-in handle', () => {
    const { container } = render(<Grid withLastColumnResizing />);
    const handle = container.querySelectorAll('thead th')[3].querySelector(HANDLE)!;
    fireEvent.pointerDown(handle, { clientX: 100, button: 0 });
    fireEvent.mouseMove(document, { clientX: 140 });
    fireEvent.mouseUp(document, { clientX: 140 });
    expect(lastStore!.columnSizing.country).toBe(190);
  });

  it('shrinks the last column while the fill column keeps the table width', () => {
    const { container } = render(<Grid withLastColumnResizing />);
    const handle = container.querySelectorAll('thead th')[3].querySelector(HANDLE)!;
    fireEvent.pointerDown(handle, { clientX: 100, button: 0 });
    fireEvent.mouseMove(document, { clientX: 60 });
    fireEvent.mouseUp(document, { clientX: 60 });
    expect(lastStore!.columnSizing.country).toBe(110);
    expect(container.querySelector('colgroup col:last-child')).not.toHaveAttribute('style');
  });

  it('uses the final visible column and still respects enableResizing: false', () => {
    const hidden = render(
      <Grid
        withLastColumnResizing
        storeOptions={{ withColumnVisibility: true, columnVisibility: { country: false } }}
      />
    );
    expect(
      hidden.container.querySelectorAll('thead th')[2].querySelector(HANDLE)
    ).toBeInTheDocument();
    hidden.unmount();

    const disabled = render(
      <Grid
        withLastColumnResizing
        storeOptions={{
          columns: [
            ...columns.slice(0, 3),
            { accessorKey: 'country', header: 'Country', enableResizing: false },
          ],
        }}
      />
    );
    expect(
      disabled.container.querySelectorAll('thead th')[3].querySelector(HANDLE)
    ).not.toBeInTheDocument();
    expect(disabled.container.querySelector('colgroup')).not.toBeInTheDocument();
  });

  it('uses the rendered last column after pinning to decide whether to add a fill column', () => {
    const pinnedDisabled = render(
      <Grid
        withLastColumnResizing
        storeOptions={{
          withColumnPinning: true,
          columnPinning: { start: ['country'], end: [] },
          columns: [
            ...columns.slice(0, 3),
            { accessorKey: 'country', header: 'Country', enableResizing: false },
          ],
        }}
      />
    );
    const headers = pinnedDisabled.container.querySelectorAll('thead th');
    expect(headers[headers.length - 1]).toHaveAttribute('data-column-id', 'city');
    expect(headers[headers.length - 1].querySelector(HANDLE)).toBeInTheDocument();
    expect(pinnedDisabled.container.querySelector('colgroup col:last-child')).not.toHaveAttribute(
      'style'
    );
    pinnedDisabled.unmount();

    const pinnedLast = render(
      <Grid
        withLastColumnResizing
        storeOptions={{
          withColumnPinning: true,
          columnPinning: { start: [], end: ['age'] },
        }}
      />
    );
    const lastHeader = pinnedLast.container.querySelector('thead th:last-child')!;
    expect(lastHeader).toHaveAttribute('data-column-id', 'age');
    expect(lastHeader.querySelector(HANDLE)).not.toBeInTheDocument();
    expect(pinnedLast.container.querySelector('colgroup')).not.toBeInTheDocument();
  });

  it('shows the guide while resizing and commits the size on release', () => {
    const { container } = render(<Grid />);
    const handle = container.querySelector(HANDLE)!;
    expect(container.querySelector(GUIDE)).not.toBeInTheDocument();

    fireEvent.pointerDown(handle, { clientX: 100, button: 0 });
    expect(container.querySelector('th[data-resizing]')).toHaveTextContent('Name');
    expect(container.querySelector(GUIDE)).toBeInTheDocument();

    fireEvent.mouseMove(document, { clientX: 120 });
    fireEvent.mouseUp(document, { clientX: 120 });
    expect(container.querySelector(GUIDE)).not.toBeInTheDocument();
    expect(lastStore!.columnSizing.name).toBe(120);
  });

  it('starts exactly one resize session for a touch gesture', () => {
    const { container } = render(<Grid />);
    const handle = container.querySelector(HANDLE)!;
    const addListener = jest.spyOn(document, 'addEventListener');

    fireEvent.pointerDown(handle, { clientX: 100, pointerType: 'touch' });
    fireEvent.touchStart(handle, { touches: [{ clientX: 100 }] });
    const types = addListener.mock.calls.map(([type]) => type);
    addListener.mockRestore();
    expect(types.filter((type) => type === 'mousemove')).toHaveLength(0);
    expect(types.filter((type) => type === 'touchmove')).toHaveLength(1);

    fireEvent.touchMove(document, { touches: [{ clientX: 130 }] });
    fireEvent.touchEnd(document, { touches: [] });
    expect(lastStore!.columnSizing.name).toBe(130);
    expect(container.querySelector(GUIDE)).not.toBeInTheDocument();
  });

  it('starts a mouse resize session from a mouse pointer', () => {
    const { container } = render(<Grid />);
    const addListener = jest.spyOn(document, 'addEventListener');
    fireEvent.pointerDown(container.querySelector(HANDLE)!, {
      clientX: 100,
      button: 0,
      pointerType: 'mouse',
    });
    const types = addListener.mock.calls.map(([type]) => type);
    addListener.mockRestore();
    expect(types.filter((type) => type === 'mousemove')).toHaveLength(1);
    fireEvent.mouseUp(document, { clientX: 110 });
    expect(lastStore!.columnSizing.name).toBe(110);
  });

  it('clamps the resize guide to the column minSize and maxSize', () => {
    const { container } = render(
      <Grid
        storeOptions={{
          columns: [
            { accessorKey: 'name', header: 'Name', size: 100, minSize: 80, maxSize: 130 },
            ...columns.slice(1),
          ],
        }}
      />
    );
    fireEvent.pointerDown(container.querySelector(HANDLE)!, { clientX: 100, button: 0 });
    fireEvent.mouseMove(document, { clientX: 200 });
    expect((container.querySelector(GUIDE) as HTMLElement).style.left).toBe('30px');
    fireEvent.mouseUp(document, { clientX: 200 });
    expect(lastStore!.table.getColumn('name')!.getSize()).toBe(130);

    fireEvent.pointerDown(container.querySelector(HANDLE)!, { clientX: 100, button: 0 });
    fireEvent.mouseMove(document, { clientX: 1 });
    expect((container.querySelector(GUIDE) as HTMLElement).style.left).toBe('-50px');
    fireEvent.mouseUp(document, { clientX: 1 });
    expect(lastStore!.table.getColumn('name')!.getSize()).toBe(80);
  });

  it('places the group resize guide where the proportionally distributed leaf sizes end', () => {
    const { container } = render(
      <Grid
        storeOptions={{
          columns: [
            { accessorKey: 'name', header: 'Name', size: 100 },
            {
              id: 'location',
              header: 'Location',
              columns: [
                { accessorKey: 'city', header: 'City', size: 100, minSize: 80, maxSize: 130 },
                { accessorKey: 'country', header: 'Country', size: 200 },
              ],
            },
            { accessorKey: 'age', header: 'Age' },
          ],
        }}
      />
    );
    const group = container.querySelector('th[data-header-group]')!;
    fireEvent.pointerDown(group.querySelector(HANDLE)!, { clientX: 100, button: 0 });
    fireEvent.mouseMove(document, { clientX: 200 });
    const left = parseFloat((container.querySelector(GUIDE) as HTMLElement).style.left);
    fireEvent.mouseUp(document, { clientX: 200 });

    const table = lastStore!.table;
    expect(table.getColumn('city')!.getSize()).toBe(130);
    expect(table.getColumn('country')!.getSize()).toBe(266.67);
    expect(left).toBeCloseTo(130 + 266.67 - 300);
  });

  it('autosizes only the leaf columns of a group header on double-click', () => {
    const { container } = render(
      <Grid
        storeOptions={{
          columns: [
            {
              id: 'location',
              header: 'Location',
              columns: [
                { accessorKey: 'city', header: 'City' },
                { accessorKey: 'country', header: 'Country' },
              ],
            },
            { accessorKey: 'age', header: 'Age' },
          ],
        }}
      />
    );
    fireEvent.doubleClick(container.querySelector('th[data-header-group]')!.querySelector(HANDLE)!);
    expect(Object.keys(lastStore!.columnSizing).sort()).toEqual(['city', 'country']);
  });

  it.each(['onEnd', 'onChange'] as const)(
    'resizes only enabled nested leaves in RTL (%s)',
    (columnResizeMode) => {
      const { container } = render(
        <DirectionProvider initialDirection="rtl" detectDirection={false}>
          <Grid
            storeOptions={{
              columnResizeMode,
              columns: [
                {
                  header: 'Person',
                  columns: [
                    {
                      header: 'Identity',
                      columns: [{ accessorKey: 'name', size: 100, enableResizing: false }],
                    },
                    { accessorKey: 'city', size: 100, maxSize: 115 },
                    { accessorKey: 'country', size: 200 },
                  ],
                },
                { accessorKey: 'age' },
              ],
            }}
          />
        </DirectionProvider>
      );
      const [person, identity] = container.querySelectorAll('th[data-header-group]');
      expect(identity.querySelector(HANDLE)).not.toBeInTheDocument();
      const handle = person.querySelector(HANDLE)!;
      fireEvent.pointerDown(handle, { clientX: 100, button: 0 });
      fireEvent.mouseMove(document, { clientX: 40 });
      const { table } = lastStore!;
      const previewedGrowth =
        columnResizeMode === 'onEnd'
          ? -parseFloat((container.querySelector(GUIDE) as HTMLElement).style.left)
          : table.getColumn('city')!.getSize() + table.getColumn('country')!.getSize() - 300;
      expect(previewedGrowth).toBe(55);
      expect(table.getColumn('country')!.getSize()).toBe(columnResizeMode === 'onEnd' ? 200 : 240);
      fireEvent.mouseUp(document, { clientX: 40 });
      expect(lastStore!.table.getColumn('city')!.getSize()).toBe(115);
      expect(lastStore!.table.getColumn('country')!.getSize()).toBe(240);
      expect(lastStore!.columnSizing).not.toHaveProperty('name');
      fireEvent.doubleClick(handle);
      expect(lastStore!.columnSizing).not.toHaveProperty('name');
    }
  );

  it('autosizes from the grid of the handle when the toolbar contains a table', () => {
    const { container } = render(
      <Grid>
        <DataGrid.Toolbar>
          <table>
            <tbody>
              <tr>
                <td>toolbar</td>
              </tr>
            </tbody>
          </table>
        </DataGrid.Toolbar>
      </Grid>
    );
    fireEvent.doubleClick(container.querySelector(HANDLE)!);
    expect(lastStore!.columnSizing.name).toBeDefined();
  });

  it('autosizes to the measured content width instead of the current cell width', () => {
    const spy = jest
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: HTMLElement) {
        const width = this.style.width === 'auto' ? 80 : 400;
        return { width, height: 20, top: 0, left: 0, right: width, bottom: 20 } as DOMRect;
      });

    const { container } = render(<Grid />);
    fireEvent.doubleClick(container.querySelector(HANDLE)!);
    expect(lastStore!.columnSizing.name).toBe(80);
    fireEvent.doubleClick(container.querySelector(HANDLE)!);
    expect(lastStore!.columnSizing.name).toBe(80);
    expect(container.querySelectorAll('table')).toHaveLength(1);
    spy.mockRestore();
  });

  it('defaults columnResizeDirection to the DirectionProvider direction', () => {
    render(
      <DirectionProvider initialDirection="rtl">
        <Grid />
      </DirectionProvider>
    );
    expect(lastStore!.table.options.columnResizeDirection).toBe('rtl');
  });

  it('keeps an explicit columnResizeDirection', () => {
    render(
      <DirectionProvider initialDirection="rtl">
        <Grid storeOptions={{ columnResizeDirection: 'ltr' }} />
      </DirectionProvider>
    );
    expect(lastStore!.table.options.columnResizeDirection).toBe('ltr');
  });

  it('follows the pointer when columnResizeDirection overrides the layout direction', () => {
    const { container } = render(
      <DirectionProvider initialDirection="rtl">
        <Grid storeOptions={{ columnResizeDirection: 'ltr' }} />
      </DirectionProvider>
    );
    fireEvent.pointerDown(container.querySelector(HANDLE)!, { clientX: 100, button: 0 });
    fireEvent.mouseMove(document, { clientX: 120 });
    const guide = container.querySelector(GUIDE) as HTMLElement;
    expect(guide.style.left).toBe('20px');
    fireEvent.mouseUp(document, { clientX: 120 });
  });
});
