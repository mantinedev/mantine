import { createOrdersApi, generateOrders, OrdersQuery } from './orders-api';

const NOW = new Date(2026, 9, 30, 12);

const BASE_QUERY: OrdersQuery = {
  page: 1,
  pageSize: 25,
  sort: { field: 'createdAt', direction: 'desc' },
  status: null,
  createdFrom: null,
  createdTo: null,
  search: '',
};

function createApi() {
  return createOrdersApi({ orders: generateOrders(2000, 7, NOW), latency: [0, 0], failureRate: 0 });
}

describe('generateOrders', () => {
  it('creates orders dated within the last 6 months', () => {
    const orders = generateOrders(2000, 7, NOW);
    const earliest = new Date(2026, 3, 30, 12).toISOString();

    expect(orders).toHaveLength(2000);
    expect(
      orders.every((order) => order.createdAt >= earliest && order.createdAt <= NOW.toISOString())
    ).toBe(true);
  });

  it('creates the same orders for the same seed', () => {
    expect(generateOrders(10, 3, NOW)).toEqual(generateOrders(10, 3, NOW));
  });
});

describe('fetchOrders', () => {
  it('returns one page with the total count', async () => {
    const page = await createApi().fetchOrders({ ...BASE_QUERY, page: 3, pageSize: 50 });

    expect(page.rows).toHaveLength(50);
    expect(page.total).toBe(2000);
  });

  it('sorts by total', async () => {
    const { rows } = await createApi().fetchOrders({
      ...BASE_QUERY,
      sort: { field: 'total', direction: 'asc' },
    });
    const totals = rows.map((row) => row.total);

    expect(totals).toEqual([...totals].sort((a, b) => a - b));
  });

  it('counts orders per status without the status filter', async () => {
    const api = createApi();
    const all = await api.fetchOrders(BASE_QUERY);
    const paid = await api.fetchOrders({ ...BASE_QUERY, status: 'paid' });

    expect(paid.statusCounts).toEqual(all.statusCounts);
    expect(paid.total).toBe(all.statusCounts.paid);
  });

  it('fails about one request in fifteen', async () => {
    const api = createOrdersApi({ orders: [], latency: [0, 0] });
    const results = await Promise.allSettled(
      Array.from({ length: 600 }, () => api.fetchOrders(BASE_QUERY))
    );
    const failures = results.filter((result) => result.status === 'rejected').length;

    expect(failures).toBeGreaterThan(15);
    expect(failures).toBeLessThan(80);
  });
});

describe('bulk actions', () => {
  it('ships only paid orders and reports the others as skipped', async () => {
    const api = createApi();
    const { rows } = await api.fetchOrders({ ...BASE_QUERY, pageSize: 100 });
    const ids = rows.map((row) => row.id);
    const paidIds = rows.filter((row) => row.status === 'paid').map((row) => row.id);

    const result = await api.markAsShipped(ids);

    expect(result.updated.sort()).toEqual(paidIds.sort());
    expect(result.skipped).toHaveLength(ids.length - paidIds.length);
  });

  it('refunds paid and shipped orders', async () => {
    const api = createApi();
    const { rows } = await api.fetchOrders({ ...BASE_QUERY, pageSize: 100 });
    const refundable = rows.filter((row) => row.status === 'paid' || row.status === 'shipped');

    const result = await api.refund(rows.map((row) => row.id));

    expect(result.updated).toHaveLength(refundable.length);
    const after = await api.fetchOrders({ ...BASE_QUERY, pageSize: 100 });
    expect(
      after.rows
        .filter((row) => refundable.some((order) => order.id === row.id))
        .every((row) => row.status === 'refunded')
    ).toBe(true);
  });
});
