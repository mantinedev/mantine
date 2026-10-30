import { configure, render, screen, userEvent, waitFor, within } from '@test-utils';
import { Notifications, notifications } from '@mantine/notifications';
import { createOrdersApi, Order, OrdersApi, OrdersPage } from './orders-api';
import { OrdersTable } from './OrdersTable';

// A page of grid rows takes a while to render in jsdom; the default 1s is tight on a busy machine
configure({ asyncUtilTimeout: 3000 });

const STATUS_CYCLE = ['paid', 'shipped', 'pending', 'refunded', 'cancelled'] as const;

/** 60 orders, ORD-10001 is the oldest; statuses cycle paid, shipped, pending, refunded, cancelled */
function createFixtures(): Order[] {
  return Array.from({ length: 60 }, (_, index) => {
    const number = `ORD-${10001 + index}`;
    return {
      id: number,
      number,
      customerName: index === 0 ? 'Ada Lovelace' : `Customer ${index + 1}`,
      customerEmail: index === 0 ? 'ada@example.com' : `customer${index + 1}@example.com`,
      status: STATUS_CYCLE[index % STATUS_CYCLE.length],
      items: (index % 5) + 1,
      total: (index + 1) * 10,
      createdAt: new Date(Date.UTC(2026, 7, 1 + index, 12)).toISOString(),
    };
  });
}

function createTestApi(orders = createFixtures()) {
  const api = createOrdersApi({ orders, latency: [0, 0], failureRate: 0 });
  jest.spyOn(api, 'fetchOrders');
  jest.spyOn(api, 'markAsShipped');
  jest.spyOn(api, 'refund');
  return api;
}

function renderTable({ url = '/', api = createTestApi() }: { url?: string; api?: OrdersApi } = {}) {
  window.history.replaceState(null, '', url);
  render(
    <>
      <Notifications />
      <OrdersTable api={api} />
    </>
  );
  return { api, search: () => new URLSearchParams(window.location.search) };
}

function lastQuery(api: OrdersApi) {
  const calls = jest.mocked(api.fetchOrders).mock.calls;
  return calls[calls.length - 1][0];
}

function dataRows() {
  return screen.getAllByRole('row').filter((row) => within(row).queryAllByRole('cell').length > 0);
}

function rowOf(number: string) {
  return screen.getByRole('cell', { name: number }).closest('tr')!;
}

async function waitForRow(number: string) {
  return (await screen.findByRole('cell', { name: number })).closest('tr')!;
}

async function selectRows(user: ReturnType<typeof userEvent.setup>, numbers: string[]) {
  for (const number of numbers) {
    await user.click(within(rowOf(number)).getByRole('checkbox'));
  }
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

afterEach(() => {
  window.history.replaceState(null, '', '/');
  notifications.clean();
  jest.useRealTimers();
});

describe('loading orders', () => {
  it('shows the newest orders first, 25 per page', async () => {
    renderTable();
    await waitForRow('ORD-10060');
    const rows = dataRows();
    expect(rows).toHaveLength(25);
    expect(within(rows[0]).getByRole('cell', { name: 'ORD-10060' })).toBeInTheDocument();
  });

  it('shows the customer email under the name', async () => {
    renderTable({ url: '/?sort=number.asc' });
    const row = await waitForRow('ORD-10001');
    expect(within(row).getByText('Ada Lovelace')).toBeInTheDocument();
    expect(within(row).getByText('ada@example.com')).toBeInTheDocument();
  });

  it('formats the total as currency', async () => {
    renderTable({ url: '/?sort=number.asc' });
    const row = await waitForRow('ORD-10001');
    expect(within(row).getByRole('cell', { name: '$10.00' })).toBeInTheDocument();
  });

  it('keeps the previous rows visible while the next page loads', async () => {
    const api = createTestApi();
    const { search } = renderTable({ api });
    await waitForRow('ORD-10060');

    const pending = deferred<OrdersPage>();
    jest.mocked(api.fetchOrders).mockReturnValueOnce(pending.promise);
    await userEvent.setup().click(screen.getByRole('button', { name: '2' }));

    expect(search().get('page')).toBe('2');
    expect(screen.getByRole('cell', { name: 'ORD-10060' })).toBeInTheDocument();
  });

  it('shows an error with a Retry button when the request fails', async () => {
    const api = createTestApi();
    jest.mocked(api.fetchOrders).mockRejectedValueOnce(new Error('The server did not respond.'));
    renderTable({ api });

    expect(await screen.findByText('Could not load orders')).toBeInTheDocument();
    expect(screen.getByText('The server did not respond.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
  });

  it('loads the page again when Retry is pressed', async () => {
    const user = userEvent.setup();
    const api = createTestApi();
    jest.mocked(api.fetchOrders).mockRejectedValueOnce(new Error('The server did not respond.'));
    renderTable({ api });

    await user.click(await screen.findByRole('button', { name: 'Retry' }));

    expect(await screen.findByRole('cell', { name: 'ORD-10060' })).toBeInTheDocument();
    expect(screen.queryByText('Could not load orders')).not.toBeInTheDocument();
  });

  it('shows an empty state that clears the filters when nothing matches', async () => {
    const user = userEvent.setup();
    const { search } = renderTable({ url: '/?q=nobody&status=paid' });

    expect(await screen.findByText('No orders match the filters')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));

    expect(search().toString()).toBe('');
    expect(await screen.findByRole('cell', { name: 'ORD-10060' })).toBeInTheDocument();
  });
});

describe('url state', () => {
  it('requests the view described by the URL', async () => {
    const { api } = renderTable({
      url: '/?q=customer&status=paid&from=2026-08-01&to=2026-09-15&sort=total.asc&page=2&size=10',
    });
    await waitFor(() => expect(api.fetchOrders).toHaveBeenCalled());

    expect(lastQuery(api)).toEqual({
      search: 'customer',
      status: 'paid',
      createdFrom: '2026-08-01',
      createdTo: '2026-09-15',
      sort: { field: 'total', direction: 'asc' },
      page: 2,
      pageSize: 10,
    });
  });

  it('ignores invalid URL values', async () => {
    const { api } = renderTable({ url: '/?status=lost&sort=customer.up&page=-3&size=7' });
    await waitFor(() => expect(api.fetchOrders).toHaveBeenCalled());

    expect(lastQuery(api)).toMatchObject({
      status: null,
      sort: { field: 'createdAt', direction: 'desc' },
      page: 1,
      pageSize: 25,
    });
  });

  it('writes the page to the URL', async () => {
    const user = userEvent.setup();
    const { search } = renderTable();
    await waitForRow('ORD-10060');

    await user.click(screen.getByRole('button', { name: '2' }));

    expect(search().get('page')).toBe('2');
    expect(await screen.findByRole('cell', { name: 'ORD-10035' })).toBeInTheDocument();
  });

  it('sorts on the server when a sortable header is clicked', async () => {
    const user = userEvent.setup();
    const { api, search } = renderTable();
    await waitForRow('ORD-10060');

    await user.click(screen.getByRole('button', { name: 'Total' }));

    await waitFor(() => expect(lastQuery(api).sort).toEqual({ field: 'total', direction: 'desc' }));
    expect(search().get('sort')).toBe('total.desc');
  });

  it('sorts only by order number, total and created date', async () => {
    renderTable();
    await waitForRow('ORD-10060');
    const header = screen.getAllByRole('row')[0];

    ['Order', 'Total', 'Created'].forEach((name) => {
      expect(within(header).getByRole('button', { name })).toBeInTheDocument();
    });
    ['Customer', 'Status', 'Items'].forEach((name) => {
      expect(within(header).queryByRole('button', { name })).not.toBeInTheDocument();
    });
  });

  it('goes back to the first page when the page size changes', async () => {
    const user = userEvent.setup();
    const { search } = renderTable({ url: '/?page=2' });
    await waitForRow('ORD-10035');

    await user.click(screen.getByRole('combobox', { name: 'Rows per page' }));
    await user.click(screen.getByRole('option', { name: '50 / page' }));

    expect(search().get('size')).toBe('50');
    expect(search().get('page')).toBeNull();
  });
});

describe('filters', () => {
  it('searches after typing stops and goes back to the first page', async () => {
    const user = userEvent.setup();
    const { api, search } = renderTable({ url: '/?page=2' });
    await waitForRow('ORD-10035');

    await user.type(screen.getByRole('textbox', { name: 'Search' }), 'ada@');

    await waitFor(() => expect(search().get('q')).toBe('ada@'));
    expect(search().get('page')).toBeNull();
    await waitFor(() => expect(dataRows()).toHaveLength(1));
    expect(lastQuery(api).search).toBe('ada@');
  });

  it('shows the number of orders for each status', async () => {
    const user = userEvent.setup();
    renderTable();
    await waitForRow('ORD-10060');

    await user.click(screen.getByRole('combobox', { name: 'Status' }));

    expect(screen.getByRole('option', { name: 'Paid 12' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Cancelled 12' })).toBeInTheDocument();
  });

  it('counts statuses for the search and date filters', async () => {
    const user = userEvent.setup();
    renderTable({ url: '/?from=2026-08-01&to=2026-08-10' });
    await waitForRow('ORD-10010');

    await user.click(screen.getByRole('combobox', { name: 'Status' }));

    expect(screen.getByRole('option', { name: 'Paid 2' })).toBeInTheDocument();
  });

  it('filters by status and goes back to the first page', async () => {
    const user = userEvent.setup();
    const { api, search } = renderTable({ url: '/?page=2' });
    await waitForRow('ORD-10035');

    await user.click(screen.getByRole('combobox', { name: 'Status' }));
    await user.click(screen.getByRole('option', { name: /Shipped/ }));

    expect(search().get('status')).toBe('shipped');
    expect(search().get('page')).toBeNull();
    await waitFor(() => expect(lastQuery(api).status).toBe('shipped'));
  });

  it('filters by a created date range picked in the calendar', async () => {
    jest.useFakeTimers({ now: new Date(2026, 9, 30, 12), advanceTimers: true });
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const { search } = renderTable();
    await waitForRow('ORD-10060');

    await user.click(screen.getByRole('button', { name: 'Created date' }));
    await user.click(await screen.findByRole('button', { name: '5 October 2026' }));
    await user.click(screen.getByRole('button', { name: '9 October 2026' }));
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(search().get('from')).toBe('2026-10-05');
    expect(search().get('to')).toBe('2026-10-09');
  });

  it('shows active filters as chips', async () => {
    renderTable({ url: '/?q=ada&status=paid&from=2026-08-01&to=2026-08-31' });
    const chips = await screen.findByRole('group', { name: 'Active filters' });

    expect(within(chips).getByText('Search: ada')).toBeInTheDocument();
    expect(within(chips).getByText('Status: Paid')).toBeInTheDocument();
    expect(within(chips).getByText('Created: Aug 1, 2026 – Aug 31, 2026')).toBeInTheDocument();
  });

  it('shows no chips without filters', async () => {
    renderTable();
    await waitForRow('ORD-10060');
    expect(screen.queryByRole('group', { name: 'Active filters' })).not.toBeInTheDocument();
  });

  it('removes one filter with its chip', async () => {
    const user = userEvent.setup();
    const { search } = renderTable({ url: '/?q=ada&status=paid' });
    await screen.findByRole('group', { name: 'Active filters' });

    await user.click(screen.getByRole('button', { name: 'Remove filter Status: Paid' }));

    expect(search().get('status')).toBeNull();
    expect(search().get('q')).toBe('ada');
  });

  it('empties the search field when the search chip is removed', async () => {
    const user = userEvent.setup();
    renderTable({ url: '/?q=ada' });
    await screen.findByRole('group', { name: 'Active filters' });

    await user.click(screen.getByRole('button', { name: 'Remove filter Search: ada' }));

    expect(screen.getByRole('textbox', { name: 'Search' })).toHaveValue('');
  });

  it('removes every filter with Clear all and keeps the sort', async () => {
    const user = userEvent.setup();
    const { search } = renderTable({
      url: '/?q=ada&status=paid&from=2026-08-01&to=2026-08-31&sort=total.asc&page=2',
    });
    await screen.findByRole('group', { name: 'Active filters' });

    await user.click(screen.getByRole('button', { name: 'Clear all' }));

    expect(search().toString()).toBe('sort=total.asc');
  });
});

describe('selection', () => {
  it('keeps the selection across pages', async () => {
    const user = userEvent.setup();
    renderTable();
    await waitForRow('ORD-10060');

    await selectRows(user, ['ORD-10060', 'ORD-10059']);
    await user.click(screen.getByRole('button', { name: '2' }));
    await waitForRow('ORD-10035');
    await selectRows(user, ['ORD-10035']);

    expect(screen.getByText('3 orders selected')).toBeInTheDocument();
  });

  it('shows earlier selected rows as checked when going back to their page', async () => {
    const user = userEvent.setup();
    renderTable();
    await waitForRow('ORD-10060');

    await selectRows(user, ['ORD-10060']);
    await user.click(screen.getByRole('button', { name: '2' }));
    await waitForRow('ORD-10035');
    await user.click(screen.getByRole('button', { name: '1' }));

    expect(within(await waitForRow('ORD-10060')).getByRole('checkbox')).toBeChecked();
  });

  it('clears the selection when a filter changes', async () => {
    const user = userEvent.setup();
    renderTable();
    await waitForRow('ORD-10060');
    await selectRows(user, ['ORD-10060']);

    await user.click(screen.getByRole('combobox', { name: 'Status' }));
    await user.click(screen.getByRole('option', { name: /Paid/ }));

    await waitFor(() => expect(screen.queryByText('1 order selected')).not.toBeInTheDocument());
    expect(screen.queryByRole('button', { name: 'Mark as shipped' })).not.toBeInTheDocument();
  });
});

describe('bulk actions', () => {
  // On the first page: ORD-10060 cancelled, ORD-10059 refunded, ORD-10058 pending,
  // ORD-10057 shipped, ORD-10056 paid
  const MIXED = ['ORD-10060', 'ORD-10059', 'ORD-10058', 'ORD-10057', 'ORD-10056'];

  async function openAction(name: string, numbers = MIXED) {
    const user = userEvent.setup();
    const result = renderTable();
    await waitForRow('ORD-10060');
    await selectRows(user, numbers);
    await user.click(screen.getByRole('button', { name }));
    return { user, ...result };
  }

  it('asks to confirm marking as shipped with the number of orders and the skipped ones', async () => {
    await openAction('Mark as shipped');
    const dialog = screen.getByRole('dialog');

    expect(within(dialog).getByText('Mark 5 orders as shipped?')).toBeInTheDocument();
    expect(within(dialog).getByText(/4 orders will be skipped/)).toBeInTheDocument();
    expect(
      within(dialog).getByRole('button', { name: 'Mark 1 order as shipped' })
    ).toBeInTheDocument();
  });

  it('asks to confirm the refund with the number of orders and the skipped ones', async () => {
    await openAction('Refund');
    const dialog = screen.getByRole('dialog');

    expect(within(dialog).getByText('Refund 5 orders?')).toBeInTheDocument();
    expect(within(dialog).getByText(/3 orders will be skipped/)).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Refund 2 orders' })).toBeInTheDocument();
  });

  it('changes nothing when the confirmation is cancelled', async () => {
    const { user, api } = await openAction('Refund');

    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancel' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(api.refund).not.toHaveBeenCalled();
    expect(screen.getByText('5 orders selected')).toBeInTheDocument();
  });

  it('ships only the paid orders and reports the skipped ones', async () => {
    const { user, api } = await openAction('Mark as shipped');

    await user.click(screen.getByRole('button', { name: 'Mark 1 order as shipped' }));

    expect(await screen.findByText('1 order marked as shipped')).toBeInTheDocument();
    expect(screen.getByText(/4 orders skipped/)).toBeInTheDocument();
    expect(api.markAsShipped).toHaveBeenCalledWith(expect.arrayContaining(MIXED));
  });

  it('reloads the current page after an action', async () => {
    const { user, api } = await openAction('Refund');
    const callsBefore = jest.mocked(api.fetchOrders).mock.calls.length;

    await user.click(screen.getByRole('button', { name: 'Refund 2 orders' }));

    await waitFor(() => expect(api.fetchOrders).toHaveBeenCalledTimes(callsBefore + 1));
    await waitFor(() =>
      expect(within(rowOf('ORD-10056')).getByText('Refunded')).toBeInTheDocument()
    );
    expect(within(rowOf('ORD-10057')).getByText('Refunded')).toBeInTheDocument();
  });

  it('clears the selection after an action', async () => {
    const { user } = await openAction('Refund');

    await user.click(screen.getByRole('button', { name: 'Refund 2 orders' }));

    await waitFor(() => expect(screen.queryByText('5 orders selected')).not.toBeInTheDocument());
  });

  it('counts orders selected on other pages', async () => {
    const user = userEvent.setup();
    renderTable();
    await waitForRow('ORD-10060');
    await selectRows(user, ['ORD-10056']);
    await user.click(screen.getByRole('button', { name: '2' }));
    await waitForRow('ORD-10035');
    await selectRows(user, ['ORD-10035']);

    await user.click(screen.getByRole('button', { name: 'Mark as shipped' }));

    // ORD-10035 is cancelled
    expect(
      within(screen.getByRole('dialog')).getByText('Mark 2 orders as shipped?')
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mark 1 order as shipped' })).toBeInTheDocument();
  });

  it('says nothing can change when no selected order allows the action', async () => {
    await openAction('Mark as shipped', ['ORD-10060', 'ORD-10059']);
    const dialog = screen.getByRole('dialog');

    expect(
      within(dialog).getByText(/None of the 2 orders selected can be changed/)
    ).toBeInTheDocument();
    expect(
      within(dialog).queryByRole('button', { name: /Mark .* as shipped/ })
    ).not.toBeInTheDocument();
  });

  it('shows the error in the dialog and keeps the selection when the action fails', async () => {
    const { user, api } = await openAction('Refund');
    jest.mocked(api.refund).mockRejectedValueOnce(new Error('The server did not respond.'));

    await user.click(screen.getByRole('button', { name: 'Refund 2 orders' }));

    const dialog = screen.getByRole('dialog');
    expect(await within(dialog).findByText('Could not refund the orders')).toBeInTheDocument();
    expect(screen.getByText('5 orders selected')).toBeInTheDocument();
  });
});
