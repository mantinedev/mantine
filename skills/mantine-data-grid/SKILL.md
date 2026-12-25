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

# Build a Mantine 10 DataGrid

For short static data use `Table` from `@mantine/core`. For cards at every width use a list. Use `DataGrid` for interactive tables or large datasets.

Install `@mantine/data-grid` with `@tanstack/react-table` v9, `@tanstack/match-sorter-utils` v9 and `@tanstack/react-virtual` v3. Import `@mantine/data-grid/styles.css` after `@mantine/core/styles.css`.

## Start with stable rows and columns

```tsx
import { DataGrid, useDataGrid, type DataGridColumnDef } from '@mantine/data-grid';

interface Order {
  id: string;
  customer: string;
  total: number;
}

const columns: DataGridColumnDef<Order>[] = [
  { accessorKey: 'customer', header: 'Customer', enableSorting: true },
  { accessorKey: 'total', header: 'Total', enableSorting: true, meta: { align: 'end' } },
];

export function Orders({ orders }: { orders: Order[] }) {
  const store = useDataGrid({
    data: orders,
    columns,
    getRowId: (row) => row.id,
    withGlobalFilter: true,
    withColumnVisibility: true,
    pageSize: 25,
  });

  return (
    <DataGrid store={store}>
      <DataGrid.Toolbar />
      <DataGrid.Footer />
    </DataGrid>
  );
}
```

- Keep `data` in state, a cache or `useMemo`. Inline filters and `?? []` can reset pagination, expansion and cell selection. Use a stable empty array. Index IDs break across deletes and server pages.
- Define columns once or memoize them. Recreating renderers remounts cells: open a menu, rerender the parent and check it stays open. Stabilize context values, row predicates, `labels`, `styles` and `classNames` too.
- Use `accessorKey` or `accessorFn` with `id` for data; `id` alone for display columns. Set `meta.label` for non-string headers. Sorting requires `enableSorting` per column; row reorder disables it. Put defaults in `initialState`, never force a removed sort back.
- Configure features and `size` on `useDataGrid`. Pair controlled state with `on<Slice>Change` and handle updater functions. Otherwise use [store getters](references/api.md#store). `pageSize` activates pagination: include a footer or controls. Keep one-page buttons hidden.

## Wire only the requested features

- **[Server pages](references/patterns.md#server-side-grid):** Control sorting, filters and pagination with `manualSorting`, `manualFiltering` and `manualPagination`. Supply `rowCount` or `pageCount` when known. Reset `pageIndex` to 0 on sort or filter changes, including search. Debounce requests, not typing. Reject stale responses. Load filter options from the API: local facets see one page.
- **[Column filters](references/patterns.md#filter-popover-with-faceted-options):** Supply toolbar inputs. Set `enableColumnFilter` or `filterFn`; bind `store.getColumnFilterValue(id)` and `store.setColumnFilter(id, value)`. Clear with `null`. Convert string facets before strict numeric or boolean comparisons. Use `arrHas` for a multi-value filter over scalar cells, `arrIncludesSome` for array cells.
- **[Selection](references/patterns.md#selection-bar-with-bulk-actions):** With pagination, select-all covers the current page. Preserve IDs across pages, filters and search. Count hidden selections and submit selected IDs, not just loaded row objects. Clear on explicit reset or successful action. For tall grids use a viewport `ActionBar` with fixed-position menus.
- **[Actions](references/patterns.md#row-actions-menu):** Use a narrow trailing `meta: { type: 'actions' }` column. Label icon buttons and stop propagation on clickable rows. Extend `columnMenuItems` instead of nesting a button inside the header sort button.
- **[Editing](references/patterns.md#row-editing-with-custom-editors):** Choose `editingMode: 'row'` or `'cell'`. Hint at double-click and show hover affordance. Default edits yield strings: use `meta.editComponent` and `meta.validate` for numbers, dates and enums. Return the save promise, write `newRow` back on success and surface rejection with `onEditSaveError`. Test Escape and failed saves. Preserve the page with `autoResetPageIndex: false`, trees with `tableOptions.autoResetExpanded: false`.
- **[Pinning and layout](references/patterns.md#column-visibility-order-sizing-and-pinning-with-saved-layout):** Supply both arrays: `{ start: [], end: [] }` for columns, `{ top: [], bottom: [] }` for rows. Skip `column.columnDef.meta?.utility` in custom menus, pinning and [exports](references/patterns.md#export). Use `getColumnLabel`.
- **[Virtualization](references/patterns.md#virtualization-and-infinite-scroll):** Paginate or virtualize large DOMs. Give `virtualize="rows"` a `height`. Virtual grids use divs with grid roles and exclude row pinning, reorder and cell spans. Guard repeated `onScrollToBottom` while fetching. In jsdom supply element dimensions and bounding boxes; configure Jest to transform ESM `@tanstack` packages.

## Check the rendered grid

- Distinguish first load, refresh, empty, no matches and failure. `loading` hides `emptyState`; use `loadingVariant="bar"` to keep stale rows usable. Show retry above stale data or inside the empty state. Clear all relevant filters on reset.
- Keep raw text regular weight and component typography intact. Use a small dot `Badge` for named statuses. End-align numbers with `meta.align: 'end'`; put cues **before** amounts. Summarize lists in one line and expand into a [detail panel](references/patterns.md#detail-panel-row-expansion).
- At 1280px fit headers and sort icons in the content area. Give spare width to the main column. Keep search and filters inside the toolbar, with accessible names and `size={store.getControlSize()}`. For `MultiSelect` set `wrapPills={false}` and `maxDisplayedValues={1}`.
- At 390px show the identifier and key values via [cards or visibility](references/patterns.md#list-view-on-small-screens). Unpin columns occupying over half the width. Give search its own row, move secondary actions to a menu and check the last row clears sticky controls.
- For [grouped records](references/patterns.md#grouping-with-totals), start useful groups expanded, show counts and totals, and keep useful grouping columns with `groupedColumnMode: false`. Built-in cards show group counts only. For mobile totals render `store.table.getRowModel().rows` and wire visibility to the fields actually shown.

For TanStack v9 use `store.table.store.state`, `sortFn` and `ColumnVisibilityState`. Row models are registered; omit `get*RowModel` options. Pass other TanStack options through `tableOptions`.

Consult the [API](references/api.md) or [patterns](references/patterns.md) by feature. For gaps use Mantine MCP `search_docs` and `get_item_doc`, [DataGrid docs](https://mantine.dev/data-grid/getting-started/) or [TanStack Table](https://tanstack.com/table/latest) for v9 internals.
