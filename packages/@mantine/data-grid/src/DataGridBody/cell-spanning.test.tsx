import { act, fireEvent } from '@testing-library/react';
import { render } from '@mantine-tests/core';
import { DataGrid } from '../DataGrid';
import { DataGridStore, useDataGrid } from '../hooks';

interface Person {
  id: string;
  name: string;
  team: string;
}

const data: Person[] = [
  { id: 'a', name: 'Alice', team: 'Red' },
  { id: 'b', name: 'Bob', team: 'Blue' },
  { id: 'c', name: 'Carol', team: 'Red' },
  { id: 'd', name: 'Dana', team: 'Blue' },
];

const columns = [
  { accessorKey: 'team', header: 'Team', spanRows: true, enableSorting: true },
  { accessorKey: 'name', header: 'Name' },
];

let store: DataGridStore<Person> | null = null;

function Grid() {
  store = useDataGrid<Person>({
    data,
    columns,
    getRowId: (row) => row.id,
    withSorting: true,
  });
  return <DataGrid store={store} />;
}

function getTeamCells(container: HTMLElement) {
  return Array.from(container.querySelectorAll('tbody tr[data-row-id]')).map((row) => {
    const cell = row.querySelector('[data-column-id="team"]');
    return cell
      ? `${row.getAttribute('data-row-id')}:${cell.getAttribute('rowspan') ?? '1'}`
      : null;
  });
}

describe('@mantine/data-grid/cell-spanning', () => {
  afterEach(() => {
    store = null;
  });

  it('updates row spans when sorting changes row adjacency', () => {
    const { container } = render(<Grid />);
    expect(getTeamCells(container)).toEqual(['a:1', 'b:1', 'c:1', 'd:1']);

    act(() => store!.table.setSorting([{ id: 'team', desc: false }]));
    expect(getTeamCells(container)).toEqual(['b:2', null, 'a:2', null]);

    act(() => store!.table.setSorting([]));
    expect(getTeamCells(container)).toEqual(['a:1', 'b:1', 'c:1', 'd:1']);
  });

  it('moves between the visible span anchors on either side of a detail panel', () => {
    const sameTeam = data.map((person) => ({ ...person, team: 'Red' }));
    function DetailGrid() {
      store = useDataGrid<Person>({
        columns,
        data: sameTeam,
        getRowId: (row) => row.id,
        withRowExpansion: true,
        withCellSelection: true,
      });
      return <DataGrid store={store} renderExpandedRow={({ row }) => row.original.name} />;
    }

    const { container } = render(<DetailGrid />);
    act(() => store!.table.setExpanded({ a: true }));
    const [first, second] = container.querySelectorAll<HTMLElement>(
      'tbody td[data-column-id="team"]'
    );
    expect(second).toHaveAttribute('rowspan', '3');
    fireEvent.mouseDown(first);
    fireEvent.mouseUp(first);
    fireEvent.keyDown(first, { key: 'ArrowDown' });
    expect(second).toHaveFocus();
    fireEvent.keyDown(second, { key: 'ArrowUp' });
    expect(first).toHaveFocus();
  });

  it('ends a physical span at each detail panel and restores it when the panels close', () => {
    const sameTeam = data.map((person) => ({ ...person, team: 'Red' }));

    function DetailGrid() {
      store = useDataGrid<Person>({
        columns,
        data: sameTeam,
        getRowId: (row) => row.id,
        withRowExpansion: true,
        withRowPinning: true,
      });
      return <DataGrid store={store} renderExpandedRow={({ row }) => row.original.name} />;
    }

    const { container } = render(<DetailGrid />);
    expect(getTeamCells(container)).toEqual(['a:4', null, null, null]);

    act(() => store!.table.setExpanded({ a: true, c: true }));
    expect(getTeamCells(container)).toEqual(['a:1', 'b:2', null, 'd:1']);
    const panel = container.querySelector('[data-expanded-row]')!;
    expect(panel).toHaveTextContent('Alice');
    expect(panel.nextElementSibling?.querySelector('[data-column-id="team"]')).toHaveTextContent(
      'Red'
    );

    act(() => store!.table.setRowPinning({ top: ['d'], bottom: ['b'] }));
    expect(getTeamCells(container)).toEqual(['d:1', 'a:1', 'c:1', 'b:1']);

    act(() => store!.table.setExpanded({}));
    expect(getTeamCells(container)).toEqual(['d:1', 'a:2', null, 'b:1']);
    act(() => store!.table.setRowPinning({ top: [], bottom: [] }));
    expect(getTeamCells(container)).toEqual(['a:4', null, null, null]);
  });
});
