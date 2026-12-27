import { type ReactNode, useState } from 'react';
import { Select } from '@mantine/core';
import { VoiceOverStart } from '../../../../.storybook/VoiceOverStart';
import {
  DataGrid,
  type DataGridColumnDef,
  type DataGridProps,
  getColumnLabel,
  numberFilterFn,
  selectFilterFn,
  textFilterFn,
  useDataGrid,
  type UseDataGridOptions,
} from './index';

export default { title: 'VoiceOver/DataGrid' };

interface Member {
  id: string;
  name: string;
  team: string;
  score: number;
  children?: Member[];
}

const members: Member[] = [
  { id: 'c', name: 'Cora', team: 'Gold', score: 30 },
  { id: 'a', name: 'Ada', team: 'Gold', score: 10 },
  { id: 'b', name: 'Ben', team: 'Blue', score: 20 },
  { id: 'd', name: 'Drew', team: 'Blue', score: 40 },
];

const columns: DataGridColumnDef<Member>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'team', header: 'Team' },
  { accessorKey: 'score', header: 'Score' },
];

const attributes = {
  table: { 'aria-label': 'Roster' },
  virtualGrid: { 'aria-label': 'Roster' },
  listView: { 'aria-label': 'Roster' },
};

const virtual = { virtualize: 'rows', height: 360 } as const;
const getRowId = (row: Member) => row.id;

function Frame({ children }: { children: ReactNode }) {
  return (
    <>
      <VoiceOverStart />
      {children}
      <input aria-label="After" readOnly />
    </>
  );
}

interface RosterProps extends Omit<DataGridProps<Member>, 'store' | 'data' | 'columns'> {
  options?: Partial<UseDataGridOptions<Member>>;
}

function Roster({ options, ...props }: RosterProps) {
  const store = useDataGrid<Member>({ data: members, columns, getRowId, ...options });
  return <DataGrid store={store} attributes={attributes} {...props} />;
}

const groupedHeaders: DataGridColumnDef<Member>[] = [
  { id: 'member', header: 'Member', columns: columns.slice(0, 2) },
  { id: 'results', header: 'Results', columns: [{ ...columns[2], aggregationFn: 'sum' }] },
];

export function TableRows() {
  const [opened, setOpened] = useState('None');
  return (
    <Frame>
      <Roster
        options={{ columns: groupedHeaders }}
        onRowClick={(row) => setOpened(row.original.name)}
      />
      <p data-activation>Opened: {opened}</p>
    </Frame>
  );
}

function Details({ grid }: { grid?: boolean }) {
  const [reviewed, setReviewed] = useState('None');
  return (
    <Frame>
      <Roster
        {...(grid && virtual)}
        options={{ withRowExpansion: true, getRowCanExpand: (row) => row.id === 'c' }}
        renderExpandedRow={({ row }) => (
          <button type="button" onClick={() => setReviewed(row.original.name)}>
            Review {row.original.name}
          </button>
        )}
      />
      <p data-review>Reviewed: {reviewed}</p>
    </Frame>
  );
}

export function TableDetails() {
  return <Details />;
}

export function GridDetails() {
  return <Details grid />;
}

const nested = [
  { ...members[0], children: [{ ...members[1], children: [members[2]] }] },
  members[3],
];

export function TreeRows() {
  return (
    <Frame>
      <Roster options={{ data: nested, getSubRows: (row) => row.children }} />
    </Frame>
  );
}

export function ListCards() {
  return (
    <Frame>
      <Roster
        listView
        selectOnRowClick
        options={{
          withRowSelection: true,
          withRowExpansion: true,
          rowPinning: { top: ['d'], bottom: ['b'] },
        }}
        renderExpandedRow={({ row }) => <p>Details for {row.original.name}</p>}
      >
        <DataGrid.Footer statusFormat="long" />
      </Roster>
    </Frame>
  );
}

export function ListGroups() {
  return (
    <Frame>
      <Roster
        listView="flat"
        options={{ grouping: ['team'] }}
        renderListItem={({ row }) => (
          <span>
            {row.original.name}, {row.original.score} points
          </span>
        )}
      />
    </Frame>
  );
}

export function GroupRows() {
  return (
    <Frame>
      <Roster options={{ grouping: ['team'], withRowSelection: true }}>
        <DataGrid.Footer statusFormat="long" />
      </Roster>
    </Frame>
  );
}

export function GridGroups() {
  return (
    <Frame>
      <Roster {...virtual} options={{ grouping: ['team'], withCellSelection: true }} />
    </Frame>
  );
}

function Loading({ grid }: { grid?: boolean }) {
  const [stage, setStage] = useState(0);
  return (
    <Frame>
      <button type="button" onClick={() => setStage((value) => (value + 1) % 5)}>
        Next load stage
      </button>
      <Roster
        {...(grid && virtual)}
        options={{ data: stage < 2 ? [] : stage === 4 ? members : members.slice(0, 2) }}
        emptyState="No registrations"
        loading={stage === 1 || stage === 3}
        loadingVariant={grid ? 'bar' : 'overlay'}
        skeletonRowCount={2}
      />
    </Frame>
  );
}

export function TableLoading() {
  return <Loading />;
}

export function GridLoading() {
  return <Loading grid />;
}

const sortable: DataGridColumnDef<Member>[] = [
  { accessorKey: 'name', header: 'Name', enableSorting: true },
  { accessorKey: 'team', header: 'Team', enableSorting: true },
  { accessorKey: 'score', header: 'Score', enableSorting: true },
];

export function TableSort() {
  return (
    <Frame>
      <Roster options={{ columns: sortable }} />
    </Frame>
  );
}

export function GridSort() {
  return (
    <Frame>
      <Roster {...virtual} options={{ columns: sortable }} withColumnMenu />
    </Frame>
  );
}

export function MultipleSort() {
  const [sorting, setSorting] = useState([
    { id: 'team', desc: false },
    { id: 'score', desc: true },
  ]);
  return (
    <Frame>
      <Roster options={{ columns: sortable, sorting, onSortingChange: setSorting }} />
    </Frame>
  );
}

function Search({ mode }: { mode: 'table' | 'list' | 'grid' }) {
  const store = useDataGrid({ data: members, columns, getRowId, withGlobalFilter: true });
  return (
    <Frame>
      <DataGrid
        store={store}
        {...(mode === 'grid' && virtual)}
        listView={mode === 'list'}
        attributes={mode === 'list' && store.getRowCounts().filtered === 0 ? {} : attributes}
        emptyState={({ isFiltered }) => (isFiltered ? 'No matching members' : 'No registrations')}
      >
        <DataGrid.Toolbar>
          <DataGrid.GlobalFilter placeholder="Find members" />
          <DataGrid.RowCount data-count />
        </DataGrid.Toolbar>
      </DataGrid>
    </Frame>
  );
}

export function TableSearch() {
  return <Search mode="table" />;
}

export function GridSearch() {
  return <Search mode="grid" />;
}

export function ListSearch() {
  return <Search mode="list" />;
}

const filters: DataGridColumnDef<Member>[] = [
  { accessorKey: 'name', header: 'Name', filterFn: textFilterFn },
  { accessorKey: 'team', header: 'Team', filterFn: selectFilterFn },
  { accessorKey: 'score', header: 'Score', filterFn: numberFilterFn },
];

function Filter({ children }: { children: ReactNode }) {
  return (
    <Frame>
      <Roster options={{ columns: filters, withFaceting: true }} emptyState="No matching members">
        <DataGrid.Toolbar>
          {children}
          <DataGrid.ClearFilters />
          <DataGrid.RowCount data-count />
        </DataGrid.Toolbar>
      </Roster>
    </Frame>
  );
}

export function TextFilter() {
  return (
    <Filter>
      <DataGrid.TextFilter column="name" placeholder="Member name" />
    </Filter>
  );
}

export function NumberFilter() {
  return (
    <Filter>
      <DataGrid.NumberFilter column="score" />
    </Filter>
  );
}

export function SingleFilter() {
  return (
    <Filter>
      <DataGrid.SelectFilter column="team" multiple={false} />
    </Filter>
  );
}

export function MultiFilter() {
  return (
    <Filter>
      <DataGrid.SelectFilter column="team" searchable maxDisplayedValues={1} />
    </Filter>
  );
}

export function ToggleFilter() {
  return (
    <Frame>
      <Roster
        options={{
          columns: [columns[0], { accessorKey: 'team', header: 'Team', filterFn: 'equals' }],
        }}
      >
        <DataGrid.Toolbar>
          <DataGrid.FilterChip label="Archived" disabled />
          <DataGrid.ToggleFilter column="team" label="Gold only" value="Gold" />
          <DataGrid.ClearFilters />
          <DataGrid.RowCount data-count />
        </DataGrid.Toolbar>
      </Roster>
    </Frame>
  );
}

export function CustomChip() {
  const store = useDataGrid({ data: members, columns: filters, getRowId });
  const team = store.getColumnFilterValue('team');
  return (
    <Frame>
      <DataGrid store={store} attributes={attributes}>
        <DataGrid.Toolbar>
          <DataGrid.FilterChip
            label="Team"
            value={typeof team === 'string' ? team : undefined}
            onClear={() => store.setColumnFilter('team', undefined)}
          >
            <button type="button" onClick={() => store.setColumnFilter('team', 'Gold')}>
              Show Gold
            </button>
            <button type="button" onClick={() => store.setColumnFilter('team', 'Blue')}>
              Show Blue
            </button>
          </DataGrid.FilterChip>
          <DataGrid.RowCount data-count />
        </DataGrid.Toolbar>
      </DataGrid>
    </Frame>
  );
}

export function ToolbarMenus() {
  return (
    <Frame>
      <Roster options={{ withColumnVisibility: true }}>
        <DataGrid.Toolbar>
          <DataGrid.ColumnVisibilityToggle />
          <DataGrid.ExportButton rows="selected" formats={['csv']}>
            Export selected
          </DataGrid.ExportButton>
          <DataGrid.ExportButton />
        </DataGrid.Toolbar>
      </Roster>
    </Frame>
  );
}

export function PageArrows() {
  return (
    <Frame>
      <Roster
        options={{ pageSize: 1, withRowNumbers: true }}
        labels={{ paginationPrevious: 'Earlier members', paginationNext: 'Later members' }}
      >
        <DataGrid.Footer pagination="arrows" withPageSize={false} statusFormat="long" />
      </Roster>
    </Frame>
  );
}

export function PageSize() {
  return (
    <Frame>
      <Roster options={{ pageSize: 2 }}>
        <DataGrid.Footer pageSizeOptions={[2, 4]} />
      </Roster>
    </Frame>
  );
}

export function PageSelection() {
  return (
    <Frame>
      <Roster
        options={{ pageSize: 2, withRowSelection: true }}
        labels={{ selectAll: 'Select page' }}
      >
        <DataGrid.Footer pagination="arrows" withPageSize={false} statusFormat="long" />
      </Roster>
    </Frame>
  );
}

const selectable = {
  withRowSelection: true,
  enableRowSelection: (row: { id: string }) => row.id !== 'a',
};

export function RowSelection() {
  return (
    <Frame>
      <Roster options={selectable} selectOnRowClick labels={{ rowCount: 'Available: {count}' }}>
        <DataGrid.Toolbar>
          <DataGrid.RowCount />
        </DataGrid.Toolbar>
        <DataGrid.SelectionBar />
        <DataGrid.Footer statusFormat="long" />
      </Roster>
    </Frame>
  );
}

export function SingleSelection() {
  return (
    <Frame>
      <Roster options={{ ...selectable, enableMultiRowSelection: false }} selectOnRowClick />
    </Frame>
  );
}

export function GridSelection() {
  return (
    <Frame>
      <Roster {...virtual} options={{ withRowSelection: true }} selectOnRowClick>
        <DataGrid.SelectionBar floating withCloseButton={false}>
          <DataGrid.ClearSelection>Remove all members from selection</DataGrid.ClearSelection>
        </DataGrid.SelectionBar>
      </Roster>
    </Frame>
  );
}

const cellColumns: DataGridColumnDef<Member>[] = [
  columns[0],
  { accessorKey: 'team', header: 'Team', enableCellSelection: false },
  columns[2],
];

export function TableCells() {
  return (
    <Frame>
      <Roster options={{ columns: cellColumns, withCellSelection: true }} />
    </Frame>
  );
}

export function GridCells() {
  return (
    <Frame>
      <Roster {...virtual} options={{ columns: cellColumns, withCellSelection: true }} />
    </Frame>
  );
}

export function TableSpans() {
  return (
    <Frame>
      <Roster
        options={{
          columns: [{ accessorKey: 'team', header: 'Team', spanRows: true }, columns[0]],
          withCellSelection: true,
        }}
      />
    </Frame>
  );
}

const editable: DataGridColumnDef<Member>[] = [
  { accessorKey: 'score', header: 'Score', meta: { disableEditing: true } },
  {
    accessorKey: 'name',
    header: 'Name',
    meta: {
      label: 'Member name',
      validate: (value) => (String(value).trim() ? null : 'Enter a member name'),
    },
  },
  columns[1],
];

function Editing({
  mode,
}: {
  mode: 'cell' | 'row' | 'grid' | 'blur' | 'cancel' | 'remote' | 'portal';
}) {
  const [data, setData] = useState(members);
  const [result, setResult] = useState('Unchanged');
  const store = useDataGrid<Member>({
    data,
    getRowId,
    columns:
      mode === 'portal'
        ? [
            { accessorKey: 'name', header: 'Name', meta: { disableEditing: true } },
            {
              accessorKey: 'team',
              header: 'Team',
              meta: {
                editComponent: ({ value, onChange, cell }) => (
                  <Select
                    aria-label={getColumnLabel(cell.column)}
                    value={String(value)}
                    onChange={onChange}
                    allowDeselect={false}
                    data={['Gold', 'Blue']}
                  />
                ),
              },
            },
          ]
        : editable,
    editingMode: mode === 'row' ? 'row' : 'cell',
    withCellSelection: mode === 'cell' || mode === 'grid',
    cellEditOnBlur: mode === 'cancel' ? 'cancel' : 'save',
    onEditSave: ({ newRow }) => {
      if (mode === 'remote' && newRow.name === 'taken') {
        return new Promise<void>((_, reject) => {
          window.setTimeout(() => reject(new Error('Name already taken')), 1800);
        });
      }
      setData((current) => current.map((member) => (member.id === newRow.id ? newRow : member)));
      setResult(`Saved ${newRow.name} in ${newRow.team}`);
    },
    onEditCancel: () => setResult('Discarded'),
    onEditSaveError: (error) => setResult(error instanceof Error ? error.message : 'Save failed'),
  });
  const status = store.editing?.status;

  return (
    <Frame>
      <DataGrid
        {...(mode === 'grid' && virtual)}
        store={store}
        attributes={attributes}
        withFloatingEditActions={mode === 'row'}
      />
      {mode === 'remote' ? (
        <p data-result role="status">
          {status === 'saving' ? 'Saving member' : store.editing && !status ? null : result}
        </p>
      ) : (
        <p data-result>{result}</p>
      )}
    </Frame>
  );
}

export function CellEdit() {
  return <Editing mode="cell" />;
}

export function GridEdit() {
  return <Editing mode="grid" />;
}

export function RowEdit() {
  return <Editing mode="row" />;
}

export function BlurSave() {
  return <Editing mode="blur" />;
}

export function BlurCancel() {
  return <Editing mode="cancel" />;
}

export function RemoteEdit() {
  return <Editing mode="remote" />;
}

export function PortalEdit() {
  return <Editing mode="portal" />;
}

const registrations = Array.from({ length: 48 }, (_, index) => ({
  id: `r${index + 1}`,
  name: `Member ${index + 1}`,
  team: index % 2 ? 'Blue' : 'Gold',
  score: index + 1,
}));

export function VirtualRows() {
  return (
    <Frame>
      <Roster
        options={{ data: registrations, columns: groupedHeaders }}
        virtualize="rows"
        height={220}
        virtualScrollConfig={{ overscan: 2 }}
      />
    </Frame>
  );
}

const weeks: DataGridColumnDef<Member>[] = Array.from({ length: 12 }, (_, index) => ({
  id: `w${index + 1}`,
  header: `Week ${index + 1}`,
  accessorFn: (member: Member) => `R${member.score} W${index + 1}`,
  size: 140,
}));

const firstRegistrations = registrations.slice(0, 3);

function Matrix({ mode }: { mode: 'narrow' | 'columns' | 'both' }) {
  const store = useDataGrid<Member>({
    data: mode === 'both' ? registrations : firstRegistrations,
    columns: weeks,
    getRowId,
    withCellSelection: true,
    columnPinning: mode === 'columns' ? { start: [], end: ['w12'] } : undefined,
  });
  return (
    <Frame>
      {mode === 'both' && (
        <button
          type="button"
          onClick={() => {
            store.scrollToRow(20);
            store.scrollToColumn(8);
          }}
        >
          Jump to member 21, week 9
        </button>
      )}
      <DataGrid
        store={store}
        attributes={attributes}
        style={{ width: mode === 'narrow' ? 120 : 450 }}
        virtualize={mode === 'both' ? 'rows,columns' : 'columns'}
        height={220}
        virtualColumnConfig={{ overscan: mode === 'narrow' ? 0 : 1 }}
        virtualScrollConfig={{ overscan: 1 }}
      />
    </Frame>
  );
}

export function VirtualColumns() {
  return <Matrix mode="columns" />;
}

export function VirtualWindow() {
  return <Matrix mode="both" />;
}

export function NarrowGrid() {
  return <Matrix mode="narrow" />;
}

function Reorder({ cells }: { cells?: boolean }) {
  const [data, setData] = useState(members);
  return (
    <Frame>
      <Roster
        options={{
          data,
          onRowOrderChange: setData,
          withRowReorder: true,
          withCellSelection: cells,
          rowPinning: cells ? undefined : { top: ['d'], bottom: [] },
        }}
      />
    </Frame>
  );
}

export function RowReorder() {
  return <Reorder />;
}

export function CellReorder() {
  return <Reorder cells />;
}

export function ColumnReorder() {
  return (
    <Frame>
      <Roster withColumnMenu options={{ withColumnReorder: true }} />
    </Frame>
  );
}

export function ColumnPlacement() {
  return (
    <Frame>
      <Roster
        withColumnMenu
        options={{
          withColumnVisibility: true,
          withColumnPinning: true,
          withColumnResizing: true,
        }}
      >
        <DataGrid.Toolbar>
          <DataGrid.ColumnVisibilityToggle />
        </DataGrid.Toolbar>
      </Roster>
    </Frame>
  );
}
