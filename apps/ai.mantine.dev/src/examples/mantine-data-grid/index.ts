import dynamic from 'next/dynamic';
import type { SkillExample } from '../types';

export const DATA_GRID_EXAMPLES: SkillExample[] = [
  {
    id: 'orders-table',
    title: 'Order management',
    description:
      'Server-side sorting, filters and pagination, filter chips, URL state, bulk actions across pages',
    prompt: `Build the orders table of a shop admin panel. The data comes from a server: sorting, filtering and pagination happen on the server, never on the client.

Data:

- a mock API module with about 2,000 generated orders (number, customer name and email, status: pending, paid, shipped, refunded or cancelled, number of items, total, created date within the last 6 months)
- the API takes page, page size, sort, status filter, created date range and a search query, and returns one page of rows with the total count and the count of orders per status for the current filters
- every request waits 300–900 ms; about one request in fifteen fails

Table:

- columns: order number, customer (name with email under it), status, items, total, created date; total and items are right-aligned
- sortable by order number, total and created date
- a search field (order number, customer name or email), a status filter that shows the number of orders for each status, and a created date range filter
- active filters show as chips above the table; each chip removes its filter, and "Clear all" removes all of them
- search, filters, sort, page and page size are kept in the URL, so reloading or sharing the link shows the same view
- changing a filter, the search or the page size goes back to the first page
- while a page loads, the previous rows stay visible with a loading indicator; a failed request shows an error with a "Retry" button; no results show an empty state with a way to clear filters

Selection:

- rows can be selected across pages; the selection survives page changes and is cleared when filters change
- with a selection, a bar shows how many orders are selected with "Mark as shipped" and "Refund" actions; both ask for confirmation with the number of orders, only apply to orders whose status allows it, and say how many were skipped
- after an action, the current page reloads

The component is shown on a demo page that already has a title: do not add a page title or intro text.

Write tests for the component.`,
    component: dynamic(() =>
      import('./OrdersTable/OrdersTable').then((module) => module.OrdersTable)
    ),
    fullWidth: true,
    loadCode: () => import('./OrdersTable/code.json'),
  },
  {
    id: 'inventory-editor',
    title: 'Inventory editor',
    description:
      'Inline cell editing with validation, pending changes, pinned columns, save and discard',
    prompt: `Build the inventory editor of a warehouse app: staff correct stock, prices and warehouse assignments directly in the table, then save all changes at once.

Data:

- about 300 generated products: SKU, name, category, warehouse (one of 4), stock, reorder level, unit price, last counted date
- a mock save function that waits 600 ms and rejects the save when a SKU it receives is locked (2 generated products are locked for an ongoing count)

Table:

- SKU and name stay visible on the left while the other columns scroll horizontally; columns can be resized
- stock, reorder level and unit price are edited in place with number fields, warehouse with a select; SKU, name and last counted date are read only
- stock and reorder level are whole numbers of 0 or more; unit price is above 0 with 2 decimals; an invalid value shows its error at the cell and is not accepted
- Enter or leaving the cell commits the edit, Escape cancels it
- changed cells are marked until they are saved or discarded; a counter shows how many products have unsaved changes
- products whose stock is at or below the reorder level are marked as low stock; the mark must stay readable on selected and edited rows
- a filter shows only low stock products, and a search finds products by SKU or name
- sortable by name, stock and unit price; numbers are right-aligned

Saving:

- "Save changes" sends only the changed products and shows a notification with the number saved; "Discard changes" restores the original values after a confirmation
- when the save is rejected, nothing is saved, the locked products are pointed out in the table and the other changes stay pending
- leaving the page with unsaved changes is not prevented, but a warning is shown next to the save button

The component is shown on a demo page that already has a title: do not add a page title or intro text.

Write tests for the component.`,
    component: dynamic(() =>
      import('./InventoryEditor/InventoryEditor').then((module) => module.InventoryEditor)
    ),
    fullWidth: true,
    loadCode: () => import('./InventoryEditor/code.json'),
  },
  {
    id: 'budget-report',
    title: 'Budget report',
    description:
      'Tree rows with sums per level, period switch, regrouping, sticky total row, CSV export',
    prompt: `Build the budget report of a finance app: the annual budget of a company, broken down by department, team and cost line, with planned and actual spending.

Data:

- generated data for one year: 5 departments, 2–4 teams each, 3–6 cost lines per team (for example "Cloud hosting", "Contractors", "Travel")
- each cost line has a planned and an actual amount per quarter

Table:

- rows form a tree: department, team, cost line; each department and team shows the sum of the rows under it
- columns: name, planned, actual, variance (actual minus planned) and variance percent; the year totals are shown by default
- each level can be expanded and collapsed, and there are "Expand all" and "Collapse all" controls; departments are expanded on load
- over-budget variances are visible without relying on color alone
- money columns are right-aligned with digits of equal width, formatted as currency without cents
- the name column stays visible while the other columns scroll horizontally
- a total row for the whole company stays visible at the bottom of the table
- sortable by planned, actual and variance; sorting keeps the tree and sorts within each level

View options:

- a period control switches between the full year and one quarter; all amounts and sums follow the period
- a "Group by cost line" option regroups the table by cost line name across all teams, with a sum per cost line
- "Export CSV" downloads the rows as currently shown, including sums, with the hierarchy visible in the name column

The component is shown on a demo page that already has a title: do not add a page title or intro text.

Write tests for the component.`,
    component: dynamic(() =>
      import('./BudgetReport/BudgetReport').then((module) => module.BudgetReport)
    ),
    fullWidth: true,
    loadCode: () => import('./BudgetReport/code.json'),
  },
  {
    id: 'log-explorer',
    title: 'Log explorer',
    description:
      '50,000 virtualized rows, typo-tolerant search, saved column layout, expandable JSON rows',
    prompt: `Build the log explorer of an observability tool: engineers browse a large batch of application logs in the browser.

Data:

- 50,000 generated log entries over the last 24 hours, newest first: timestamp, level (debug, info, warn, error), service (one of 8), message, request id, duration in ms, and a JSON payload of 3–10 fields
- generate the data once with a fixed seed so the same entries appear on every load

Table:

- scrolling through all 50,000 entries stays smooth, and the table fills the available height of the page
- columns: timestamp (with milliseconds), level, service, message, request id, duration; the message column takes the remaining width and long messages are cut with an ellipsis
- a search finds entries by message or request id and tolerates small typos
- filters for level and service, each allowing several values
- columns can be shown, hidden, reordered and resized; the column layout is remembered between visits, with a way to reset it
- sortable by timestamp and duration
- clicking a row expands it to show the full message and the formatted JSON payload, with a "Copy JSON" button
- a footer shows the number of entries matching the filters out of the total

The component is shown on a demo page that already has a title: do not add a page title or intro text.

Write tests for the component.`,
    component: dynamic(() =>
      import('./LogExplorer/LogExplorer').then((module) => module.LogExplorer)
    ),
    fullWidth: true,
    loadCode: () => import('./LogExplorer/code.json'),
  },
  {
    id: 'finds-register',
    title: 'Archaeological finds register',
    description:
      'Grouping with totals, column menus, row actions in modals, cards on small screens',
    prompt: `Build the finds register of an archaeological excavation: the team records every object found and reviews the finds by trench and layer.

Data:

- about 400 generated finds: find number (for example "T2-L3-041"), trench (T1–T5), stratigraphic layer (L1–L6, numbered from the surface down), material (ceramic, bone, metal, glass, stone, shell), description, weight in grams, condition (complete, fragment, corroded), date found, finder
- dates fall within one 6-week excavation season

Table:

- by default rows are grouped by trench, then by layer; each group row shows the number of finds and their total weight
- grouping can be switched to material or turned off
- layers sort by depth (L1 first), not alphabetically
- each column header has a menu to sort, pin to the left and hide the column
- filters for material and condition, and a search by find number or description
- weight is right-aligned in grams, shown as kilograms above 1,000 g

Row actions:

- each row has a menu with "Edit", "Move to layer" and "Delete"
- "Edit" opens a modal with a form for the find; saving updates the row
- "Move to layer" asks for the new layer, renumbers the find number to match and updates the group totals
- "Delete" asks for confirmation with the find number

Small screens:

- on screens narrower than a tablet, each find shows as a card with its find number, material, description, weight and the row actions, keeping the grouping

The component is shown on a demo page that already has a title: do not add a page title or intro text.

Write tests for the component.`,
    component: dynamic(() =>
      import('./FindsRegister/FindsRegister').then((module) => module.FindsRegister)
    ),
    fullWidth: true,
    loadCode: () => import('./FindsRegister/code.json'),
  },
];
