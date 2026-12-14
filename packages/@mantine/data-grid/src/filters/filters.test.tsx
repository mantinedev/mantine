import { act } from 'react';
import { render } from '@mantine-tests/core';
import {
  createOperatorFilterFn,
  DataGrid,
  DataGridColumnDef,
  DataGridProps,
  DataGridStore,
  fuzzyFilter,
  fuzzySort,
  numberOperators,
  stringOperators,
  useDataGrid,
  UseDataGridOptions,
} from '../index';

interface Person {
  name: string;
  age: number;
  tags: string[] | null;
}

const data: Person[] = [
  { name: 'Alice', age: 30, tags: ['b', 'a'] },
  { name: 'Bob', age: 25, tags: null },
  { name: 'Anna', age: 41, tags: ['c', 'a'] },
];

const columns: DataGridColumnDef<Person>[] = [
  { accessorKey: 'name', header: 'Name', enableColumnFilter: true },
  { accessorKey: 'age', header: 'Age', filterFn: 'equals' },
  { accessorKey: 'tags', header: 'Tags' },
];

let lastStore: DataGridStore<Person> | null = null;

function Grid({
  columns: columnsProp = columns,
  storeOptions,
  ...props
}: Omit<DataGridProps<Person>, 'store' | 'columns'> & {
  columns?: DataGridColumnDef<Person>[];
  storeOptions?: Partial<UseDataGridOptions<Person>>;
}) {
  const store = useDataGrid<Person>({ data, columns: columnsProp, ...storeOptions });
  lastStore = store;
  return <DataGrid store={store} {...props} />;
}

function bodyNames(container: HTMLElement) {
  return Array.from(container.querySelectorAll('tbody tr')).map(
    (row) => row.querySelector('td')?.textContent
  );
}

describe('@mantine/data-grid/filters', () => {
  it('sorts ranked global matches before matches found in an earlier column', () => {
    const rows = ['B', 'Zfind', 'A', 'find10', 'find', 'find2'].map((name) => ({
      name,
      age: 0,
      tags: [name.length === 1 ? 'find' : 'other'],
    }));
    render(
      <Grid
        columns={[
          { accessorFn: (row) => row.tags?.[0], id: 'tag', header: 'Tag' },
          { accessorKey: 'name', header: 'Name', sortFn: fuzzySort, enableSorting: true },
        ]}
        storeOptions={{
          data: rows,
          withGlobalFilter: true,
          globalFilterFn: fuzzyFilter,
          tableOptions: {
            initialState: { globalFilter: 'find', sorting: [{ id: 'name', desc: false }] },
          },
        }}
      />
    );

    const sorted = () => lastStore!.table.getRowModel().rows.map((row) => row.original.name);
    const expected = ['find', 'find2', 'find10', 'Zfind', 'A', 'B'];
    expect(sorted()).toEqual(expected);
    act(() => lastStore!.table.setSorting([{ id: 'name', desc: true }]));
    expect(sorted()).toEqual([...expected].reverse());
    act(() => lastStore!.setGlobalFilter(''));
    expect(sorted()).toEqual(['Zfind', 'find10', 'find2', 'find', 'B', 'A']);
  });

  it('setColumnFilter writes, replaces and removes entries', () => {
    const { container } = render(<Grid />);

    act(() => lastStore!.setColumnFilter('name', 'A'));
    expect(lastStore!.columnFilters).toEqual([{ id: 'name', value: 'A' }]);
    expect(bodyNames(container)).toEqual(['Alice', 'Anna']);

    act(() => lastStore!.setColumnFilter('age', 41));
    act(() => lastStore!.setColumnFilter('name', 'An'));
    expect(lastStore!.columnFilters).toEqual([
      { id: 'name', value: 'An' },
      { id: 'age', value: 41 },
    ]);
    expect(bodyNames(container)).toEqual(['Anna']);

    act(() => lastStore!.setColumnFilter('name', ''));
    expect(lastStore!.columnFilters).toEqual([{ id: 'age', value: 41 }]);

    act(() => lastStore!.setColumnFilter('age', null));
    expect(lastStore!.columnFilters).toEqual([]);

    act(() => lastStore!.setColumnFilter('age', undefined));
    expect(lastStore!.columnFilters).toEqual([]);
    expect(bodyNames(container)).toEqual(['Alice', 'Bob', 'Anna']);
  });

  it('setColumnFilters accepts an updater and resetColumnFilters clears the state', () => {
    render(<Grid />);

    act(() => lastStore!.setColumnFilters([{ id: 'name', value: 'Bo' }]));
    expect(lastStore!.columnFilters).toEqual([{ id: 'name', value: 'Bo' }]);

    act(() => lastStore!.setColumnFilters((old) => [...old, { id: 'age', value: 25 }]));
    expect(lastStore!.columnFilters).toHaveLength(2);

    act(() => lastStore!.resetColumnFilters());
    expect(lastStore!.columnFilters).toEqual([]);
  });

  it('getColumnFilterValue reads the current value', () => {
    render(<Grid />);
    expect(lastStore!.getColumnFilterValue('name')).toBeUndefined();
    act(() => lastStore!.setColumnFilter('name', 'Al'));
    expect(lastStore!.getColumnFilterValue('name')).toBe('Al');
  });

  it('clears column filters even when the table has initial filters', () => {
    const { container } = render(
      <Grid
        storeOptions={{
          tableOptions: { initialState: { columnFilters: [{ id: 'name', value: 'Bo' }] } },
        }}
      />
    );
    expect(bodyNames(container)).toEqual(['Bob']);
    act(() => lastStore!.resetColumnFilters());
    expect(lastStore!.columnFilters).toEqual([]);
    expect(bodyNames(container)).toEqual(['Alice', 'Bob', 'Anna']);
  });

  it('calls onColumnFiltersChange when controlled', () => {
    const spy = jest.fn();
    render(<Grid storeOptions={{ columnFilters: [], onColumnFiltersChange: spy }} />);
    act(() => lastStore!.setColumnFilter('name', 'A'));
    expect(spy).toHaveBeenCalledTimes(1);
    expect(typeof spy.mock.calls[0][0]).toBe('function');
    expect(spy.mock.calls[0][0]([])).toEqual([{ id: 'name', value: 'A' }]);
  });

  describe('faceted getters', () => {
    it('return empty results when withFaceting is off', () => {
      render(<Grid />);
      expect(lastStore!.getFacetedUniqueValues('name')).toEqual([]);
      expect(lastStore!.getFacetedMinMaxValues('age')).toBeUndefined();
    });

    it('getFacetedUniqueValues flattens arrays, drops nulls, stringifies and sorts', () => {
      render(<Grid storeOptions={{ withFaceting: true }} />);
      expect(lastStore!.getFacetedUniqueValues('tags')).toEqual([
        { value: 'a', label: 'a' },
        { value: 'b', label: 'b' },
        { value: 'c', label: 'c' },
      ]);
      expect(lastStore!.getFacetedUniqueValues('age')).toEqual([
        { value: '25', label: '25' },
        { value: '30', label: '30' },
        { value: '41', label: '41' },
      ]);
      expect(lastStore!.getFacetedUniqueValues('missing')).toEqual([]);
    });

    it('getFacetedMinMaxValues returns the numeric range', () => {
      render(<Grid storeOptions={{ withFaceting: true }} />);
      expect(lastStore!.getFacetedMinMaxValues('age')).toEqual([25, 41]);
      expect(lastStore!.getFacetedMinMaxValues('missing')).toBeUndefined();
    });

    it('omits empty facet options without dropping a literal space or numeric zero', () => {
      render(
        <Grid
          storeOptions={{
            withFaceting: true,
            data: [
              { name: '', age: 0, tags: ['', 'x'] },
              { name: ' ', age: 10, tags: null },
            ],
          }}
        />
      );
      expect(lastStore!.getFacetedUniqueValues('name')).toEqual([{ value: ' ', label: ' ' }]);
      expect(lastStore!.getFacetedUniqueValues('tags')).toEqual([{ value: 'x', label: 'x' }]);
      expect(lastStore!.getFacetedUniqueValues('age')).toContainEqual({ value: '0', label: '0' });
    });
  });

  describe('operator utilities', () => {
    it('lists the string operators in order', () => {
      expect(stringOperators.map((op) => op.value)).toEqual([
        'contains',
        'equals',
        'startsWith',
        'endsWith',
        'isEmpty',
        'isNotEmpty',
      ]);
    });

    it('filter through filterFn: createOperatorFilterFn(...) with an { operator, value } state', () => {
      const { container } = render(
        <Grid
          columns={[
            {
              accessorKey: 'name',
              header: 'Name',
              filterFn: createOperatorFilterFn(stringOperators),
            },
            {
              accessorKey: 'age',
              header: 'Age',
              filterFn: createOperatorFilterFn(numberOperators),
            },
          ]}
        />
      );

      act(() => lastStore!.setColumnFilter('name', { operator: 'startsWith', value: 'A' }));
      expect(bodyNames(container)).toEqual(['Alice', 'Anna']);

      act(() => lastStore!.setColumnFilter('age', { operator: 'gt', value: 35 }));
      expect(bodyNames(container)).toEqual(['Anna']);

      act(() => lastStore!.resetColumnFilters());
      expect(bodyNames(container)).toEqual(['Alice', 'Bob', 'Anna']);
    });
  });

  it('ignores setColumnFilter for columns with enableColumnFilter: false', () => {
    const { container } = render(
      <Grid
        columns={[
          { accessorKey: 'name', header: 'Name', enableColumnFilter: false },
          { accessorKey: 'age', header: 'Age', enableColumnFilter: true },
        ]}
      />
    );
    act(() => lastStore!.setColumnFilter('name', 'A'));
    expect(lastStore!.columnFilters).toEqual([]);
    expect(bodyNames(container)).toEqual(['Alice', 'Bob', 'Anna']);
  });

  it('keeps TanStack enableColumnFilter defaults (no enableColumnFilter: false override)', () => {
    render(
      <Grid
        columns={[{ accessorKey: 'name', header: 'Name' }]}
        storeOptions={{ withFiltering: true }}
      />
    );
    expect(lastStore!.table.getColumn('name')!.getCanFilter()).toBe(true);
  });
});
