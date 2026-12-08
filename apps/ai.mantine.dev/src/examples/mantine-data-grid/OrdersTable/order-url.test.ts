import { readOrderQuery, writeOrderQuery } from './order-url';

it('round-trips filters, sort and pagination through the URL', () => {
  const query = {
    ...readOrderQuery(''),
    page: 2,
    pageSize: 50,
    sort: 'created' as const,
    desc: true,
    status: 'paid' as const,
    search: 'chen@example.com',
    from: '2026-06-01',
    to: '2026-10-01',
  };
  writeOrderQuery(query);
  expect(readOrderQuery()).toEqual(query);
  window.history.replaceState({}, '', '/');
});

it('ignores malformed page, status and date values', () => {
  const query = readOrderQuery('?page=-8&size=1000&status=unknown&from=today&sort=customer');
  expect(query).toMatchObject({ page: 0, pageSize: 20, status: null, from: null, sort: null });
});

it('restores all page sizes available in the footer', () => {
  expect(readOrderQuery('?size=25').pageSize).toBe(25);
  expect(readOrderQuery('?size=100').pageSize).toBe(100);
});
