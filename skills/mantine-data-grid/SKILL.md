---
name: mantine-data-grid
description: >
  Build data tables with `@mantine/data-grid` (DataGrid on TanStack Table v9). Use this skill when:
  (1) building an admin list, orders table or any table with sorting, filtering or pagination,
  (2) connecting a grid to an API with server-side sorting, filtering and pagination,
  (3) adding row selection with bulk actions, row actions or inline cell/row editing,
  (4) rendering grouped rows, tree data, pinned or resizable columns, or 10k+ rows with virtualization,
  (5) adding a toolbar, filter controls, export or a custom footer to a grid,
  or (6) any task involving `DataGrid`, `useDataGrid`, `DataGridColumnDef` or `@tanstack/react-table` inside a Mantine app.
---

# Mantine DataGrid Skill

Written for Mantine 10.x. `@mantine/data-grid` is built on TanStack Table **v9** (not v8): see
[Coming from TanStack Table v8](#coming-from-tanstack-table-v8).

## Overview

`DataGrid` renders the table, utility columns (selection, expand, row numbers, drag handle),
toolbar, footer and loading/empty states. `useDataGrid` creates the **store**: it owns the TanStack
table (`store.table`), turns features on from the options you pass and exposes state getters. Filter
inputs, bulk actions and row actions are your own Mantine components wired to the store.

Install `@mantine/data-grid` with its peers `@tanstack/react-table`, `@tanstack/react-virtual` and
`@tanstack/match-sorter-utils`, and import `@mantine/data-grid/styles.css` after `@mantine/core/styles.css`.

## DataGrid or Table

| Need | Use |
|---|---|
| Static, read-only rows that fit on one screen, no interaction | `Table` from `@mantine/core` (`Table.ScrollContainer` for width) |
| Any of: sort, filter, search, paginate, select, edit, resize/pin/hide columns, group, tree, export, 1000+ rows | `DataGrid` |
| Rows that are really cards (avatars, multi-line content, actions) on every screen | A list of `Card`/`Paper` components; `DataGrid` with `listView` only when the same data also needs a table |

`<DataGrid data={data} columns={columns} />` works without a store, but only with defaults. Every
feature (pagination, selection, editing, size, controlled state) is an option of `useDataGrid`, so
create the store as soon as you need one.

## Columns

```tsx
interface Order {
  id: string;
  customer: string;
  status: 'paid' | 'pending' | 'refunded';
  total: number;
  createdAt: string;
}

const columns: DataGridColumnDef<Order>[] = [
  { accessorKey: 'customer', header: 'Customer', enableSorting: true, size: 220 },
  {
    accessorKey: 'status',
    header: 'Status',
    filterFn: 'equals',
    cell: ({ getValue }) => <StatusBadge status={getValue<Order['status']>()} />,
  },
  {
    accessorKey: 'total',
    header: 'Total',
    enableSorting: true,
    meta: { align: 'end' },
    cell: ({ getValue }) => currency.format(getValue<number>()),
  },
  { accessorKey: 'createdAt', header: 'Created', enableSorting: true, sortFn: 'datetime' },
];
```

- Accessor columns (`accessorKey` with dot paths, or `accessorFn` + `id`) can be sorted, filtered, grouped and edited; display columns (`id` only) hold buttons; group columns (`columns: [...]`) build multi-level headers.
- `meta` holds the grid settings: `label` (used by visibility menu, list view, export, group rows; set it when `header` is not a string), `align: 'end'` for numbers (adds tabular figures), `type: 'actions'`, `disableEditing`, `disableExport`, `disableColumnMenu`, `validate`, `editComponent`, `aggregationLabel`, `formatAggregatedValue`.
- `size`, `minSize`, `maxSize` are pixels (defaults 150 / 20 / unlimited). Defaults for all columns: `tableOptions: { defaultColumn: { size: 180 } }`.
- Type columns as `DataGridColumnDef<T>[]` or build them with `createDataGridColumnHelper<T>()`. Untyped arrays defined outside `useDataGrid` widen `accessorKey` to `string` and fail to type-check.

## Core patterns

### Client-side grid: sort, search, paginate

```tsx
function OrdersTable({ orders }: { orders: Order[] }) {
  const store = useDataGrid({
    data: orders,
    columns,
    getRowId: (row) => row.id,
    withGlobalFilter: true,
    withColumnVisibility: true,
    pageSize: 25,
  });

  return (
    <DataGrid store={store} highlightOnHover>
      <DataGrid.Toolbar />
      <DataGrid.Footer />
    </DataGrid>
  );
}
```

`DataGrid.Toolbar` without children renders search (`withGlobalFilter`), the columns menu
(`withColumnVisibility`) and the export menu. `DataGrid.Footer` renders status, page size and pages;
rows are paginated as soon as `pageSize` is set, so a paginated grid always needs it (or own controls).

### Controlled state

Each slice has a `<slice>` + `on<Slice>Change` pair on `useDataGrid` (`sorting`, `columnFilters`,
`globalFilter`, `pagination`, `rowSelection`, `expanded`, `grouping`, `columnVisibility`,
`columnOrder`, `columnSizing`, `columnPinning`, `rowPinning`, `cellSelection`, `editing`); passing
either half turns the feature on. Uncontrolled state is read with `store.getSorting()`,
`store.getPagination()` and the other getters. State types come from `@tanstack/react-table`
(`SortingState`, `ColumnFiltersState`, `PaginationState`, `RowSelectionState` = `Record<id, true>`).

### Server-side data

```tsx
const [sorting, setSorting] = useState<SortingState>([]);
const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 25 });
const [debouncedFilters] = useDebouncedValue(columnFilters, 300);
const query = useOrdersQuery({ sorting, columnFilters: debouncedFilters, pagination });
const resetPage = () => setPagination((current) => ({ ...current, pageIndex: 0 }));

const store = useDataGrid({
  data: query.data?.rows ?? EMPTY_ROWS,
  columns,
  getRowId: (row) => row.id,
  manualSorting: true,
  sorting,
  onSortingChange: (updater) => { setSorting(updater); resetPage(); },
  manualFiltering: true,
  columnFilters,
  onColumnFiltersChange: (updater) => { setColumnFilters(updater); resetPage(); },
  manualPagination: true,
  pagination,
  onPaginationChange: setPagination,
  rowCount: query.data?.total ?? 0,
});

<DataGrid store={store} loading={query.isFetching} loadingVariant="bar">
  <DataGrid.Toolbar>
    <OrderFilters store={store} />
  </DataGrid.Toolbar>
  <DataGrid.Footer />
</DataGrid>
```

`EMPTY_ROWS` is a module-level `[]`. `rowCount` drives the footer range and page count; pass
`pageCount` when only the page count is known, or neither for an unknown total (`Page 3` with
previous/next).

### Filtering

The grid stores filters but renders no filter inputs: put Mantine inputs in `DataGrid.Toolbar` (or a
`Popover` from it) bound to `store.getColumnFilterValue(id)` / `store.setColumnFilter(id, value)`
(`''`, `null`, `undefined` remove it; `store.resetColumnFilters()` clears all). Filtering turns on for
columns with `enableColumnFilter: true` or a `filterFn`. `withFaceting: true` adds
`store.getFacetedUniqueValues(id)` (`Select` data) and `store.getFacetedMinMaxValues(id)`
(`RangeSlider` bounds).

### Selection and bulk actions

```tsx
const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
const store = useDataGrid({
  data,
  columns,
  getRowId: (row) => row.id,
  rowSelection,
  onRowSelectionChange: setRowSelection,
  pageSize: 25,
});

<DataGrid store={store}>
  <DataGrid.Toolbar />
  <DataGrid.SelectionBar>
    <Button size={store.getControlSize()} variant="default" onClick={archiveSelected}>
      Archive
    </Button>
  </DataGrid.SelectionBar>
  <DataGrid.Footer />
</DataGrid>
```

`archiveSelected` sends `Object.keys(rowSelection)` to the API, then calls `setRowSelection({})`.
`DataGrid.SelectionBar` replaces the toolbar while rows are selected (`floating` keeps the toolbar and
floats the bar over the rows). Selected row objects: `store.table.getSelectedRowModel().rows`.
`enableMultiRowSelection: false` gives radio selection, `enableRowSelection: (row) => boolean`
disables some rows, `selectOnRowClick` on `DataGrid` selects by clicking the row.

### Row actions

A display column with `meta: { type: 'actions' }` and `cell: ({ row }) => <OrderActions order={row.original} />`
is end-aligned, 80px wide, not sortable, filterable, resizable, editable or exported. Use
`ActionIcon variant="default"` with an `aria-label`, or a kebab `Menu` for more than two actions. Row
navigation goes in `onRowClick` on `DataGrid` (also fired by Enter on a focused row); clicks on
action buttons bubble to the row, so stop propagation in the actions cell when the row is clickable.

### Editing

```tsx
const [data, setData] = useState(initialOrders);
const store = useDataGrid({
  data,
  columns,
  getRowId: (row) => row.id,
  editingMode: 'cell',
  pageSize: 25,
  autoResetPageIndex: false,
  onEditSave: async ({ newRow, changedColumnIds }) => {
    await api.updateOrder(newRow.id, pick(newRow, changedColumnIds));
    setData((current) => current.map((row) => (row.id === newRow.id ? newRow : row)));
  },
  onEditSaveError: (error) => notifications.show({ color: 'red', message: String(error) }),
});
```

`editingMode: 'cell'` edits one cell (double-click, or `editTrigger: 'click'`; Enter or blur saves,
Escape cancels). `editingMode: 'row'` edits a whole row, started by double-click or
`row.startEditing()` from an actions column. A returned promise keeps the editor open until it
settles; a rejection keeps the drafts and calls `onEditSaveError`. `meta.validate` blocks invalid
values, `meta.editComponent` replaces the text input, `getCellStatus` tints `dirty`/`invalid` cells.

### Empty, loading and error states

```tsx
<DataGrid
  store={store}
  loading={query.isFetching}
  loadingVariant="bar"
  emptyState={({ isFiltered, table }) =>
    query.isError ? (
      <ErrorState onRetry={query.refetch} />
    ) : isFiltered ? (
      <NoMatches onClear={() => table.resetColumnFilters()} />
    ) : (
      <NoOrders />
    )
  }
/>
```

`loading` with no rows shows skeleton rows; with rows it shows `loadingVariant`: `overlay` (default,
blocks interaction), `bar` (rows stay usable; use for refetch, pagination and infinite scroll) or
`skeleton`. `emptyState` is not shown while `loading` is set. There is no error prop: render the error
through `emptyState` (data is empty after a failed first load) or above the grid when stale rows stay.

## Rules

Load `mantine-ui` together with this skill (and `mantine-testing` for tests): button variants, text
hierarchy and surfaces come from there.

- **`data` keeps its identity between renders.** Every new array resets the page index (client-side
  pagination), expanded rows and cell selection. Keep it in state, a query cache or `useMemo`; never
  pass `rows.filter(...)` or `query.data?.rows ?? []` inline (use a module-level empty array).
- **Columns are defined once.** Put them at module level or in `useMemo`. `cell`, `header` and
  `aggregatedCell` functions are rendered as React components, so a columns array rebuilt on every
  render remounts every cell (open menus close, inputs lose focus). Values a cell needs from the
  component go through `row.original`, React context, or `store` getters such as
  `store.getControlSize()`, which are stable.
- **Rows have ids.** Pass `getRowId: (row) => row.id` whenever rows have a key. Without it, ids are
  array indexes and selection, pinning, expansion and editing point at the wrong rows after sorting,
  filtering, deleting or changing the server page.
- **Sorting is opt-in per column.** A column is sortable only with `enableSorting: true`;
  `withSorting: true` alone makes no column sortable. `withRowReorder` turns sorting off.
- **The filter function matches the shape of the filter value.** Faceted values are strings, so
  `filterFn: 'equals'` never matches number or boolean cells: convert the value in `onChange` or use
  `weakEquals` for numbers. A `MultiSelect` over a scalar column needs `filterFn: 'arrHas'`;
  `arrIncludesSome` only matches cells whose value is an array (tags).
- **Server-side grids reset the page themselves.** With `manualPagination`, the page index is not
  reset when sorting or filters change: set `pageIndex: 0` in `onSortingChange` and
  `onColumnFiltersChange`. Debounce text filters before they reach the request, not before
  `setColumnFilter` (the input must stay responsive). `withFaceting` sees only the current page:
  load filter options from the API.
- **Editing never changes `data`.** Write `newRow` back in `onEditSave`. The default editor is a text
  input and saves strings: give number, date and enum columns an `editComponent` (`NumberInput`,
  `DateInput`, `Select`). With client pagination, set `autoResetPageIndex: false` so a save does not
  jump to page 1; with tree data, `tableOptions: { autoResetExpanded: false }` so it does not
  collapse the tree.
- **Size belongs to the store.** `size` is a `useDataGrid` option (`xs`–`xl`, default `sm`), not a
  `DataGrid` prop. Buttons and inputs placed in the toolbar, selection bar, footer and cells use
  `size={store.getControlSize()}`.
- **Pinning state has both keys.** `columnPinning` is `{ start: [], end: [] }` and `rowPinning` is
  `{ top: [], bottom: [] }`; `left`/`right` are TanStack v8 names. Utility columns are pinned first
  by the grid; do not list them. Row pinning needs `getRowId`.
- **Code that walks columns skips utility columns.** `table.getAllLeafColumns()` includes the
  selection, expand, row number and drag columns: filter out `column.columnDef.meta?.utility` in
  custom visibility menus, exports and settings panels. Use `getColumnLabel(column)` for labels.
- **Select-all works per page.** With pagination on, the header checkbox selects the current page
  only. Selection keeps ids of rows that were deleted or filtered out: clear it after a bulk action.
- **Virtualization needs `height`.** `virtualize="rows"` (or `"columns"`, `"rows,columns"`) renders
  `div`s with grid roles, a sticky header, and no row pinning, row reorder or cell spanning.
  `onScrollToBottom` fires on every scroll event near the bottom: ignore it while a page is loading.
- **Values cells read from your own context are memoized.** Body rows only re-render when their
  row changes, but a context value created on every render (`value={{ onEdit, onDelete }}`)
  re-renders every cell that reads it, including row action menus. Build it with `useMemo` over
  the values it holds.
- **Row-wide options keep their identity.** `enableRowSelection`, `getRowCanExpand`,
  `getCellStatus`, `getRowHeight`, `labels`, `classNames` and `styles` are compared by identity:
  an inline function or object re-renders every row on every state change. Define them at module
  level or in `useMemo`/`useCallback`. Event handlers (`onRowClick`, `onEditSave`,
  `renderExpandedRow`) can stay inline. More than ~1,000 rows in the DOM make every interaction
  slow in the browser itself: paginate or set `virtualize="rows"`; debounce a text search over
  large data with `useDebouncedValue` before it reaches `globalFilter`.
- **Jest needs TanStack transformed.** TanStack Table v9 is published as ES modules only: add
  `transformIgnorePatterns: ['/node_modules/(?!@tanstack/)']` to a jest config before the first
  grid test (vitest needs nothing). jsdom has no layout, so a virtualized grid renders no rows
  there: give `HTMLElement` an `offsetHeight`/`offsetWidth` and `getBoundingClientRect` size in
  the test setup.
- **The column menu is extended, not replaced.** `columnMenuItems` adds items to the built-in menu
  (sort, pin, hide, group). A custom header with its own menu ends up inside the sort button
  (nested buttons): for a different menu, disable sorting on that column or use
  `meta.disableColumnMenu` and put the menu next to the grid.

## UX rules

- **Raw cell values use regular weight.** Do not make identifiers, names, totals or other plain
  repeated text bold or semibold just to establish hierarchy; column position and alignment
  already identify them. Components rendered in cells keep their own default typography: do not
  override a `Badge` or another component's built-in weight to enforce this rule. For repeated
  named statuses in nonnumeric columns, use a small `Badge variant="dot"` with a meaningful theme
  `color` rather than a filled color badge. Keep the badge surface neutral so color is a mild cue,
  not the only way to read the status.
- **Rows are one line high.** A cell never stacks a list whose length varies (the items of an
  order, tags, addresses, assignees): rows of uneven height break the rhythm of the grid and make
  it hard to scan. The cell shows a one-line summary (`3 items`, `House Espresso +2 more`), and
  the full list goes into an expandable row (`withRowExpansion`, `getRowCanExpand`,
  `renderExpandedRow`, see [Detail panel](references/patterns.md#detail-panel-row-expansion)).
  Keep the default `textOverflow="ellipsis"`; `'wrap'` is for grids of long text people read, not
  for a table of records.
- **Numeric columns keep a common end edge.** Do not append a badge, status word or action after
  a value: rows without it end at a different position and amounts stop lining up. For signed
  variances, use semantic color and, when the status needs a noncolor cue, a compact accessible
  icon *before* the number. Keep the number last and end-aligned with tabular figures. Put longer
  status labels in a name/status column or detail view instead.
- **Selection survives search, filters, sorting and pages.** People select a row, search for
  another and select it too: clearing the selection when the query changes throws away their
  work. Clear it only after a bulk action finishes or from an explicit "Clear selection".
  Rows selected but filtered out still count in the selection bar ("3 selected, 1 hidden by
  filters").
- **The bar for selected rows sits on the screen, not at the end of the grid.** A grid taller than
  the screen pushes `DataGrid.SelectionBar floating` below the fold, where nobody sees it. For
  grids longer than one screen use an `ActionBar` (fixed to the bottom of the viewport) driven by
  the selection; menus and popovers inside it use `floatingStrategy="fixed"`.
- **Every grid has a phone layout.** At 390px a grid shows the identifying column and the one or
  two values people come for, nothing else. Use `listView="cards"` with `renderListItem`, or hide
  secondary columns with `columnVisibility` below `sm`. Columns pushed off-screen into a
  horizontal scroll are not a phone layout.
- **Pinned columns take at most half of the narrowest screen.** Pinned columns never scroll, so
  pinning SKU and Name (430px) on a 390px screen hides every other column. Keep pinned widths
  under about 180px together, or unpin below `sm`.
- **Default widths fit the content area.** The sum of the default column widths fits the width the
  grid has at 1280px (about 900px inside an app layout). The column that holds the main content
  (message, description, name) takes the leftover width; identifiers, dates and numbers get just
  enough for their values. A header fits its label plus the sort icon: "Find num…" is a width bug.
  Horizontal scrolling is for grids that are wide by nature (spreadsheets, many metrics), not
  for six columns.
- **Editable cells show that they are editable.** Nothing tells a user that double-click edits a
  cell. Give editable cells a hover style (`cursor: text`, a subtle border or background on
  `td[data-editable]`) and a short hint in the toolbar or the empty selection bar ("Double-click a
  cell to edit"). Keep double-click editing unless the task explicitly calls for single-click;
  switching to `editTrigger: 'click'` can interfere with selection and inspection.
- **Grouped registers show records, not just a collapsed outline.** In a browse/review grid,
  start useful groups expanded and offer a compact collapse control. Keep grouping columns visible
  on desktop when their values help scan and sort individual records; use `groupedColumnMode: false`
  instead of removing them by default. Show count and aggregated values in group rows, including
  on phones. Reserve `groupedColumnMode: 'remove'` for grids where the group label truly replaces
  those columns.
- **Put record-browser controls in the grid toolbar.** Search and a few filters belong above the
  rows inside the same frame as the grouping switch, collapse control and column menu. Use compact
  inputs with accessible names; wrap them into short rows on phones instead of putting four large
  labeled fields above the data. Do not add a second page title or an explanatory banner. Every
  control in the toolbar takes `size={store.getControlSize()}`: `DataGrid.GlobalFilter` already
  does, so a `MultiSelect`, `DatePickerInput` or `Button` next to it without that size is taller
  than the search. A `MultiSelect` filter sets `wrapPills={false}` and `maxDisplayedValues={1}` so
  its pills stay on one line.
- **Keep row actions at the edge.** On desktop, use a narrow trailing actions column instead of
  squeezing its menu beside the identifier. Check that the action column stays narrow at full
  width and the description or other main-content column takes spare space.
- **Phone cards inherit group context.** Keep grouped rows visible and expanded where useful;
  each group header shows its item count and aggregate. Put the identifier, key numeric value and
  actions on the card's first line, then only the few details needed to identify the item. Do not
  repeat trench, layer or date on every card when the group heading already gives that context.
  `listView="cards"` preserves group rows but its built-in group label shows only the count; render
  a custom grouped list from `store.table.getRowModel().rows` if phone group totals are required.
  When replacing the grid with a custom phone list, a Columns menu must toggle fields that the
  cards actually render; `DataGrid.ColumnVisibilityToggle` only works inside `DataGrid`.
- **Sorting the user did not pick is not shown as theirs.** Ordering groups by depth or rows by a
  default key goes into the data or into `initialState.sorting` the user can change. A sort that is
  re-added on every change shows arrows in headers the user never clicked and cannot remove.
- **One page needs no pagination.** `DataGrid.Footer` hides the page buttons while all rows fit
  on one page (`hideWithOnePage`, on by default): do not turn it off or render your own
  pagination for a single page.
- **Toolbars and sticky rows are checked at 390px.** The search input keeps a minimum width
  (about 200px) and takes a row of its own on phones; secondary actions (export, expand all,
  reset layout) move into a `Menu`. A sticky header or total row on a short grid must not cover
  rows: give the grid a `height` that leaves the last row visible above the sticky footer.

## Coming from TanStack Table v8

`table.getState()` → `store.table.store.state` or the store getters; `sortingFn` → `sortFn`;
`VisibilityState` → `ColumnVisibilityState`; pinning `left`/`right` → `start`/`end`; there are no
`get*RowModel()` options (all row models are registered). Other TanStack options go through
`tableOptions`. Bound types: `DataGridTable<T>`, `DataGridRow<T>`, `DataGridColumn<T>`,
`DataGridCell<T>`, `DataGridFilterFn<T>`, `DataGridSortFn<T>`.

## References

Read the one that covers your task before building beyond the basic grid above:

- **[`references/patterns.md`](references/patterns.md)** — complete examples: server-side grid with URL state, filter popover with faceted options, operator filters, filter chips, fuzzy search, column visibility/pinning/sizing/reorder with persisted state, column menu, grouping with totals, tree data, row expansion detail panel, row editing with an actions column and custom editors, virtualization and infinite scroll, export, custom toolbar, selection bar and footer, list view on mobile, Styles API and theme defaults
- **[`references/api.md`](references/api.md)** — every `useDataGrid` option and store member by feature, `DataGrid` props, compound components and their props, column `meta`, editing types and table/row/cell editing APIs, filter and export helpers, labels, CSS variables, Styles API selectors

## Looking things up

If the references do not cover what you need, do not guess:

- If the Mantine MCP server (`@mantine/mcp-server`) is connected, use `search_docs` and `get_item_doc`
- Otherwise fetch `https://mantine.dev/llms.txt` and open the DataGrid pages (`https://mantine.dev/data-grid/getting-started/` and the feature pages next to it). TanStack-level APIs (`row.getIsSelected()`, `column.toggleVisibility()`) are documented at `https://tanstack.com/table/latest` (v9)
