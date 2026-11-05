export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'refunded' | 'cancelled';
export type SortKey = 'number' | 'total' | 'created';

export interface Order {
  id: string;
  number: string;
  customer: string;
  email: string;
  status: OrderStatus;
  items: number;
  total: number;
  /** ISO calendar date in `YYYY-MM-DD` format */
  created: string;
}

export interface OrderQuery {
  /** Zero-based page index */
  page: number;
  pageSize: number;
  sort: SortKey | null;
  desc: boolean;
  status: OrderStatus | null;
  /** `YYYY-MM-DD`, inclusive */
  from: string | null;
  /** `YYYY-MM-DD`, inclusive */
  to: string | null;
  search: string;
}

export interface OrderResponse {
  rows: Order[];
  total: number;
  /** Orders per status for the search and date filters, before applying the status filter */
  counts: Record<OrderStatus, number>;
}

export const STATUSES: OrderStatus[] = ['pending', 'paid', 'shipped', 'refunded', 'cancelled'];
const FIRST_NAMES = [
  'Amelia',
  'Noah',
  'Isla',
  'Oliver',
  'Maya',
  'Ethan',
  'Sofia',
  'Leo',
  'Ava',
  'Liam',
];
const LAST_NAMES = ['Chen', 'Baker', 'Singh', 'Martin', 'Rivera', 'Khan', 'Park', 'Wright'];
const today = new Date();
const day = 86400000;
const orders: Order[] = Array.from({ length: 2000 }, (_, index) => {
  const first = FIRST_NAMES[(index * 7) % FIRST_NAMES.length];
  const last = LAST_NAMES[(index * 13) % LAST_NAMES.length];
  const number = `ORD-${String(20001 + index).padStart(5, '0')}`;
  return {
    id: number,
    number,
    customer: `${first} ${last}`,
    email: `${first.toLowerCase()}.${last.toLowerCase()}${index % 19}@example.com`,
    status: STATUSES[(index * 3 + Math.floor(index / 11)) % STATUSES.length],
    items: 1 + ((index * 7) % 9),
    total: Math.round((24 + ((index * 97) % 4200) / 10) * 100) / 100,
    created: new Date(today.getTime() - ((index * 37) % 180) * day).toISOString().slice(0, 10),
  };
});

let requestNumber = 0;

export function resetOrderRequests() {
  requestNumber = 0;
}

export async function queryOrders(query: OrderQuery, signal?: AbortSignal): Promise<OrderResponse> {
  requestNumber += 1;
  const request = requestNumber;
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, 300 + (request % 7) * 100);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(new DOMException('Cancelled', 'AbortError'));
      },
      { once: true }
    );
  });
  if (request % 15 === 0) {
    throw new Error('The order service did not respond. Try again.');
  }
  const term = query.search.trim().toLowerCase();
  const matched = orders.filter(
    (order) =>
      (!term || `${order.number} ${order.customer} ${order.email}`.toLowerCase().includes(term)) &&
      (!query.from || order.created >= query.from) &&
      (!query.to || order.created <= query.to)
  );
  const counts = Object.fromEntries(
    STATUSES.map((status) => [status, matched.filter((order) => order.status === status).length])
  ) as Record<OrderStatus, number>;
  const filtered = query.status
    ? matched.filter((order) => order.status === query.status)
    : matched;
  const sorted = query.sort
    ? [...filtered].sort((a, b) => {
        const difference =
          query.sort === 'total' ? a.total - b.total : a[query.sort!].localeCompare(b[query.sort!]);
        return query.desc ? -difference : difference;
      })
    : filtered;
  return {
    rows: sorted.slice(query.page * query.pageSize, (query.page + 1) * query.pageSize),
    total: sorted.length,
    counts,
  };
}

export async function updateOrders(ids: string[], action: 'ship' | 'refund') {
  await new Promise((resolve) => setTimeout(resolve, 350));
  let updated = 0;
  for (const id of ids) {
    const order = orders.find((item) => item.id === id);
    if (
      order &&
      (action === 'ship' ? order.status === 'paid' : ['paid', 'shipped'].includes(order.status))
    ) {
      order.status = action === 'ship' ? 'shipped' : 'refunded';
      updated += 1;
    }
  }
  return { updated, skipped: ids.length - updated };
}
