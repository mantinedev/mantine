import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { IconDots, IconSearch } from '@tabler/icons-react';
import type { GroupingState, SortingState } from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import {
  ActionIcon,
  Button,
  Menu,
  MultiSelect,
  ScrollArea,
  SegmentedControl,
  Text,
  TextInput,
  useModal,
} from '@mantine/core';
import {
  DataGrid,
  fuzzyFilter,
  type DataGridColumnDef,
  type DataGridStore,
  useDataGrid,
} from '@mantine/data-grid';
import { useDebouncedValue, useMediaQuery } from '@mantine/hooks';
import {
  CONDITIONS,
  formatWeight,
  makeFinds,
  MATERIALS,
  moveToLayer,
  type Find,
  type Layer,
} from './field-data';
import { DeleteFindForm, EditFindForm, MoveFindForm } from './FindForms';
import classes from './FindsRegister.module.css';

const DEFAULT_FINDS = makeFinds();
const GROUP_OPTIONS = [
  { label: 'Trench and layer', value: 'trench' },
  { label: 'Material', value: 'material' },
  { label: 'None', value: 'none' },
];

function keepGroupOrder(grouping: GroupingState, sorting: SortingState): SortingState {
  return [
    ...grouping.map((id) => sorting.find((item) => item.id === id) ?? { id, desc: false }),
    ...sorting.filter((item) => !grouping.includes(item.id)),
  ];
}

type RecordActions = {
  edit: (find: Find) => void;
  move: (find: Find) => void;
  remove: (find: Find) => void;
};

const RecordActionsContext = createContext<RecordActions | null>(null);

function RecordMenu({ find }: { find: Find }) {
  const actions = useContext(RecordActionsContext);
  if (!actions) {
    throw new Error('Record menu requires a FindsRegister');
  }

  return (
    <span
      role="presentation"
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => event.stopPropagation()}
    >
      <Menu position="bottom-end" withinPortal>
        <Menu.Target>
          <ActionIcon variant="default" size="xs" aria-label={`Actions for ${find.number}`}>
            <IconDots size={14} />
          </ActionIcon>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Item onClick={() => actions.edit(find)}>Edit</Menu.Item>
          <Menu.Item onClick={() => actions.move(find)}>Move to layer</Menu.Item>
          <Menu.Divider />
          <Menu.Item color="red" onClick={() => actions.remove(find)}>
            Delete
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>
    </span>
  );
}

function formatDate(value: string) {
  return new Date(`${value}T12:00:00.000Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

const columns: DataGridColumnDef<Find>[] = [
  {
    accessorKey: 'trench',
    header: 'Trench',
    size: 120,
    enableSorting: true,
    enableGlobalFilter: false,
  },
  {
    accessorKey: 'layer',
    header: 'Layer',
    size: 112,
    enableSorting: true,
    sortFn: (a, b) => Number(a.original.layer.slice(1)) - Number(b.original.layer.slice(1)),
    enableGlobalFilter: false,
  },
  {
    accessorKey: 'number',
    header: 'Find number',
    size: 155,
    enableSorting: true,
    enableGlobalFilter: true,
    cell: ({ getValue }) => <span className={classes.number}>{getValue<string>()}</span>,
  },
  {
    accessorKey: 'material',
    header: 'Material',
    size: 120,
    enableSorting: true,
    filterFn: 'arrHas',
    enableGlobalFilter: false,
  },
  {
    accessorKey: 'description',
    header: 'Description',
    size: 280,
    enableSorting: true,
    enableGlobalFilter: true,
    cell: ({ getValue }) => (
      <Text size="sm" truncate>
        {getValue<string>()}
      </Text>
    ),
  },
  {
    accessorKey: 'weight',
    header: 'Weight',
    size: 112,
    enableSorting: true,
    enableGlobalFilter: false,
    aggregationFn: 'sum',
    aggregatedCell: ({ getValue }) => formatWeight(Number(getValue())),
    cell: ({ getValue }) => formatWeight(getValue<number>()),
    meta: {
      align: 'end',
      aggregationLabel: 'Total weight',
      formatAggregatedValue: (value) => formatWeight(Number(value)),
    },
  },
  {
    accessorKey: 'condition',
    header: 'Condition',
    size: 132,
    enableSorting: true,
    filterFn: 'arrHas',
    enableGlobalFilter: false,
  },
  {
    accessorKey: 'dateFound',
    header: 'Date found',
    size: 145,
    enableSorting: true,
    enableGlobalFilter: false,
    cell: ({ getValue }) => formatDate(getValue<string>()),
  },
  {
    accessorKey: 'finder',
    header: 'Finder',
    size: 116,
    enableSorting: true,
    enableGlobalFilter: false,
  },
  {
    id: 'actions',
    header: '',
    size: 52,
    meta: { type: 'actions' },
    cell: ({ row }) => <RecordMenu find={row.original} />,
  },
];

interface FiltersProps {
  search: string;
  onSearch: (value: string) => void;
  materials: string[];
  onMaterials: (value: string[]) => void;
  conditions: string[];
  onConditions: (value: string[]) => void;
}

function Filters({
  search,
  onSearch,
  materials,
  onMaterials,
  conditions,
  onConditions,
}: FiltersProps) {
  return (
    <div className={classes.filters}>
      <TextInput
        aria-label="Search finds"
        placeholder="Search by find number or description"
        leftSection={<IconSearch size={16} />}
        value={search}
        onChange={(event) => onSearch(event.currentTarget.value)}
        className={classes.search}
      />
      <MultiSelect
        aria-label="Material"
        placeholder="Any material"
        data={[...MATERIALS]}
        value={materials}
        onChange={onMaterials}
        clearable
        className={classes.filter}
      />
      <MultiSelect
        aria-label="Condition"
        placeholder="Any condition"
        data={[...CONDITIONS]}
        value={conditions}
        onChange={onConditions}
        clearable
        className={classes.filter}
      />
    </div>
  );
}

function GroupControls({
  mode,
  onMode,
  expanded,
  onExpand,
  columns,
}: {
  mode: string;
  onMode: (value: string) => void;
  expanded: boolean;
  onExpand: () => void;
  columns: ReactNode;
}) {
  return (
    <div className={classes.groupControls}>
      <Text size="sm">Group by</Text>
      <SegmentedControl
        aria-label="Group by"
        size="xs"
        data={GROUP_OPTIONS}
        value={mode}
        onChange={onMode}
      />
      <Button size="xs" variant="default" onClick={onExpand}>
        {expanded ? 'Collapse all' : 'Expand all'}
      </Button>
      {columns}
    </div>
  );
}

function PhoneColumns({ store }: { store: DataGridStore<Find> }) {
  const fields = [
    { id: 'weight', label: 'Weight' },
    { id: 'material', label: 'Material' },
    { id: 'description', label: 'Description' },
  ];

  return (
    <Menu position="bottom-end">
      <Menu.Target>
        <Button size="xs" variant="default">
          Columns
        </Button>
      </Menu.Target>
      <Menu.Dropdown>
        {fields.map(({ id, label }) => {
          const column = store.table.getColumn(id)!;
          return (
            <Menu.CheckboxItem
              key={id}
              checked={column.getIsVisible()}
              onChange={(checked) => column.toggleVisibility(checked)}
            >
              {label}
            </Menu.CheckboxItem>
          );
        })}
      </Menu.Dropdown>
    </Menu>
  );
}

function PhoneFinds({
  store,
  grouping,
  emptyContent,
}: {
  store: DataGridStore<Find>;
  grouping: GroupingState;
  emptyContent: ReactNode;
}) {
  const rows = store.table.getRowModel().rows;
  const viewport = useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer({
    count: rows.length,
    getItemKey: (index) => rows[index].id,
    getScrollElement: () => viewport.current,
    estimateSize: (index) => (rows[index].getIsGrouped() ? 38 : 96),
    gap: 8,
    overscan: 5,
  });
  const groupedByMaterial = grouping.includes('material');
  const ungrouped = grouping.length === 0;
  const showWeight = store.table.getColumn('weight')!.getIsVisible();
  const showMaterial = store.table.getColumn('material')!.getIsVisible();
  const showDescription = store.table.getColumn('description')!.getIsVisible();

  return (
    <ScrollArea.Autosize
      mah="min(65dvh, 640px)"
      scrollbars="y"
      viewportRef={viewport}
      viewportProps={{ role: 'list', 'aria-label': 'Excavation finds' }}
    >
      <div className={classes.phoneList}>
        {rows.length === 0 && emptyContent}
        <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
          {virtualizer.getVirtualItems().map((item) => {
            const row = rows[item.index];
            const itemProps = {
              role: 'listitem',
              ref: virtualizer.measureElement,
              'data-index': item.index,
              style: { transform: `translateY(${item.start}px)` },
            };
            if (row.getIsGrouped()) {
              const count = row.getLeafRows().filter((leaf) => !leaf.getIsGrouped()).length;
              const kind =
                row.groupingColumnId === 'layer'
                  ? 'Layer'
                  : row.groupingColumnId === 'trench'
                    ? 'Trench'
                    : 'Material';
              return (
                <div
                  key={row.id}
                  {...itemProps}
                  className={classes.groupItem}
                  data-depth={row.depth}
                >
                  <button
                    type="button"
                    aria-expanded={row.getIsExpanded()}
                    onClick={() => row.toggleExpanded()}
                    className={classes.groupButton}
                  >
                    <span>
                      {kind}: {String(row.groupingValue)}
                    </span>
                    <span>
                      {formatWeight(Number(row.getValue('weight')))}{' '}
                      <span className={classes.groupCount}>({count})</span>
                    </span>
                  </button>
                </div>
              );
            }

            const find = row.original;
            return (
              <div key={row.id} {...itemProps} className={classes.findCard}>
                <div className={classes.cardTop}>
                  <span className={classes.number}>{find.number}</span>
                  <span className={classes.cardActions}>
                    {showWeight && (
                      <span className={classes.weight}>{formatWeight(find.weight)}</span>
                    )}
                    <RecordMenu find={find} />
                  </span>
                </div>
                {showMaterial && (
                  <Text size="sm">
                    {groupedByMaterial ? `${find.trench} · ${find.layer}` : find.material}
                  </Text>
                )}
                {showDescription && (
                  <Text size="sm" className={classes.cardDescription}>
                    {find.description}
                  </Text>
                )}
                {ungrouped && (
                  <Text size="xs">
                    {find.trench} · {find.layer} · {formatDate(find.dateFound)}
                  </Text>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </ScrollArea.Autosize>
  );
}

export interface FindsRegisterProps {
  /** Optional initial records for a smaller register or tests */
  initialFinds?: Find[];
}

export function FindsRegister({ initialFinds = DEFAULT_FINDS }: FindsRegisterProps) {
  const [finds, setFinds] = useState(initialFinds);
  const [grouping, setGrouping] = useState<GroupingState>(['trench', 'layer']);
  const [sortingChoice, setSortingChoice] = useState<SortingState>([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebouncedValue(search, 180);
  const [materials, setMaterials] = useState<string[]>([]);
  const [conditions, setConditions] = useState<string[]>([]);
  const phone = useMediaQuery('(max-width: 48em)');
  const modal = useModal({ size: 'md', fullScreenBelow: 'sm', closeOnClickOutside: false });
  const filters = useMemo(
    () => [
      ...(materials.length ? [{ id: 'material', value: materials }] : []),
      ...(conditions.length ? [{ id: 'condition', value: conditions }] : []),
    ],
    [materials, conditions]
  );
  const sorting = useMemo(() => keepGroupOrder(grouping, sortingChoice), [grouping, sortingChoice]);

  const actions = useMemo<RecordActions>(
    () => ({
      edit: (find) =>
        modal.open({
          title: `Edit ${find.number}`,
          children: (
            <EditFindForm
              find={find}
              onCancel={modal.close}
              onSave={(updated) => {
                setFinds((current) =>
                  current.map((item) => (item.id === find.id ? updated : item))
                );
                modal.close();
              }}
            />
          ),
        }),
      move: (find) =>
        modal.open({
          title: 'Move to layer',
          children: (
            <MoveFindForm
              find={find}
              onCancel={modal.close}
              onMove={(layer: Layer) => {
                setFinds((current) => moveToLayer(current, find.id, layer));
                modal.close();
              }}
            />
          ),
        }),
      remove: (find) =>
        modal.open({
          title: 'Delete find',
          children: (
            <DeleteFindForm
              find={find}
              onCancel={modal.close}
              onDelete={() => {
                setFinds((current) => current.filter((item) => item.id !== find.id));
                modal.close();
              }}
            />
          ),
        }),
    }),
    [modal]
  );

  const store = useDataGrid<Find>({
    data: finds,
    columns,
    getRowId: (find) => find.id,
    grouping,
    onGroupingChange: setGrouping,
    groupedColumnMode: false,
    sorting,
    onSortingChange: (updater) =>
      setSortingChoice(typeof updater === 'function' ? updater(sorting) : updater),
    enableMultiSort: false,
    withColumnPinning: true,
    withColumnVisibility: true,
    withGlobalFilter: true,
    globalFilter: debouncedSearch,
    globalFilterFn: fuzzyFilter,
    columnFilters: filters,
    tableOptions: {
      initialState: { expanded: true, columnPinning: { start: [], end: ['actions'] } },
      autoResetExpanded: false,
      defaultColumn: { enableGrouping: false },
    },
  });

  const mode =
    grouping.join(',') === 'trench,layer'
      ? 'trench'
      : grouping.join(',') === 'material'
        ? 'material'
        : 'none';
  const expanded = store.table.getIsAllRowsExpanded();
  const sharedFilters = (
    <Filters
      search={search}
      onSearch={setSearch}
      materials={materials}
      onMaterials={setMaterials}
      conditions={conditions}
      onConditions={setConditions}
    />
  );
  const controls = (columns: ReactNode) => (
    <GroupControls
      mode={mode}
      onMode={(value) =>
        setGrouping(
          value === 'trench' ? ['trench', 'layer'] : value === 'material' ? ['material'] : []
        )
      }
      expanded={expanded}
      onExpand={() => store.table.toggleAllRowsExpanded()}
      columns={columns}
    />
  );
  const emptyContent = (
    <div className={classes.emptyState} role="status">
      <Text size="sm">
        {finds.length === 0 ? 'No finds recorded' : 'No finds match the search and filters'}
      </Text>
      {finds.length > 0 && (
        <Button
          size="xs"
          variant="default"
          onClick={() => {
            setSearch('');
            setMaterials([]);
            setConditions([]);
          }}
        >
          Clear filters
        </Button>
      )}
    </div>
  );

  return (
    <RecordActionsContext.Provider value={actions}>
      {phone ? (
        <div className={classes.phoneFrame}>
          <div className={classes.phoneToolbar}>
            {sharedFilters}
            {controls(<PhoneColumns store={store} />)}
          </div>
          <PhoneFinds store={store} grouping={grouping} emptyContent={emptyContent} />
        </div>
      ) : (
        <DataGrid
          store={store}
          virtualize="rows"
          withScrollArea
          height="min(65dvh, 640px)"
          stickyHeader
          withColumnMenu
          withTintedGroupRows
          emptyState={emptyContent}
          className={classes.grid}
        >
          <DataGrid.Toolbar>
            {sharedFilters}
            <div className={classes.rightControls}>
              {controls(<DataGrid.ColumnVisibilityToggle />)}
            </div>
          </DataGrid.Toolbar>
        </DataGrid>
      )}
    </RecordActionsContext.Provider>
  );
}
