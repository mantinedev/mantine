import { queryOrders, updateOrders, type OrderQuery } from './orders-api';

const query: OrderQuery = {
  page: 0,
  pageSize: 20,
  sort: null,
  desc: false,
  status: null,
  from: null,
  to: null,
  search: '',
};

it('paginates 2,000 orders on the server', async () => {
  const first = await queryOrders(query);
  const second = await queryOrders({ ...query, page: 1 });
  expect(first.total).toBe(2000);
  expect(first.rows).toHaveLength(20);
  expect(second.rows[0].id).not.toBe(first.rows[0].id);
});

it('searches and filters before sorting and pagination', async () => {
  const result = await queryOrders({
    ...query,
    search: 'Amelia Chen',
    status: 'pending',
    sort: 'total',
    desc: true,
    pageSize: 10,
  });
  expect(result.rows.length).toBeGreaterThan(0);
  expect(
    result.rows.every((row) => row.customer === 'Amelia Chen' && row.status === 'pending')
  ).toBe(true);
  expect(result.rows.map((row) => row.total)).toEqual(
    [...result.rows.map((row) => row.total)].sort((a, b) => b - a)
  );
  expect(result.counts.pending).toBeGreaterThanOrEqual(result.total);
});

it('skips ineligible orders in bulk updates', async () => {
  const first = await queryOrders(query);
  const paid = first.rows.find((row) => row.status === 'paid')!;
  const cancelled = first.rows.find((row) => row.status === 'cancelled')!;
  const result = await updateOrders([paid.id, cancelled.id], 'ship');
  expect(result).toEqual({ updated: 1, skipped: 1 });
  const refreshed = await queryOrders({ ...query, search: paid.id });
  expect(refreshed.rows[0].status).toBe('shipped');
});
