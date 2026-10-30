import dayjs from 'dayjs';

export const ORDER_STATUSES = ['pending', 'paid', 'shipped', 'refunded', 'cancelled'] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending',
  paid: 'Paid',
  shipped: 'Shipped',
  refunded: 'Refunded',
  cancelled: 'Cancelled',
};

export interface Order {
  id: string;
  number: string;
  customerName: string;
  customerEmail: string;
  status: OrderStatus;
  items: number;
  total: number;
  /** ISO date-time string */
  createdAt: string;
}

export type OrderSortField = 'number' | 'total' | 'createdAt';

export interface OrdersQuery {
  /** 1-based page number */
  page: number;
  pageSize: number;
  sort: { field: OrderSortField; direction: 'asc' | 'desc' };
  status: OrderStatus | null;
  /** `YYYY-MM-DD`, inclusive */
  createdFrom: string | null;
  /** `YYYY-MM-DD`, inclusive */
  createdTo: string | null;
  search: string;
}

export interface OrdersPage {
  rows: Order[];
  total: number;
  /** Orders per status for the search and date filters (the status filter itself is not applied) */
  statusCounts: Record<OrderStatus, number>;
}

export interface BulkActionResult {
  updated: string[];
  skipped: string[];
}

export interface OrdersApi {
  fetchOrders: (query: OrdersQuery) => Promise<OrdersPage>;
  markAsShipped: (ids: string[]) => Promise<BulkActionResult>;
  refund: (ids: string[]) => Promise<BulkActionResult>;
}

/** Statuses an order must have for each bulk action */
export const ACTION_ALLOWED_STATUSES = {
  ship: ['paid'] as OrderStatus[],
  refund: ['paid', 'shipped'] as OrderStatus[],
};

const FIRST_NAMES = [
  'Olivia',
  'Liam',
  'Emma',
  'Noah',
  'Ava',
  'Elijah',
  'Sophia',
  'Lucas',
  'Mia',
  'Mateo',
  'Amelia',
  'Levi',
  'Harper',
  'Ethan',
  'Evelyn',
  'James',
  'Luna',
  'Henry',
  'Chloe',
  'Leo',
  'Nora',
  'Kai',
  'Zoe',
  'Omar',
  'Priya',
  'Yuki',
  'Ines',
  'Tomas',
  'Hana',
  'Ravi',
];

const LAST_NAMES = [
  'Smith',
  'Johnson',
  'Garcia',
  'Miller',
  'Davis',
  'Rodriguez',
  'Martinez',
  'Lopez',
  'Wilson',
  'Anderson',
  'Thomas',
  'Taylor',
  'Moore',
  'Jackson',
  'Martin',
  'Lee',
  'Perez',
  'Thompson',
  'White',
  'Harris',
  'Clark',
  'Lewis',
  'Walker',
  'Young',
  'Nakamura',
  'Novak',
  'Kowalski',
  'Silva',
  'Patel',
  'Okafor',
];

const EMAIL_DOMAINS = ['example.com', 'mail.com', 'inbox.dev', 'post.net'];

/** Weighted so most orders are paid or shipped */
const STATUS_WEIGHTS: [OrderStatus, number][] = [
  ['pending', 0.15],
  ['paid', 0.3],
  ['shipped', 0.35],
  ['refunded', 0.1],
  ['cancelled', 0.1],
];

function createRandom(seed: number) {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickStatus(value: number): OrderStatus {
  let sum = 0;
  for (const [status, weight] of STATUS_WEIGHTS) {
    sum += weight;
    if (value < sum) {
      return status;
    }
  }
  return 'shipped';
}

export function generateOrders(count = 2000, seed = 42, now = new Date()): Order[] {
  const random = createRandom(seed);
  const end = now.getTime();
  const start = dayjs(now).subtract(6, 'month').valueOf();

  const timestamps = Array.from({ length: count }, () => start + random() * (end - start)).sort(
    (a, b) => a - b
  );

  return timestamps.map((timestamp, index) => {
    const firstName = FIRST_NAMES[Math.floor(random() * FIRST_NAMES.length)];
    const lastName = LAST_NAMES[Math.floor(random() * LAST_NAMES.length)];
    const domain = EMAIL_DOMAINS[Math.floor(random() * EMAIL_DOMAINS.length)];
    const items = 1 + Math.floor(random() * 8);
    const total = Math.round(items * (8 + random() * 120) * 100) / 100;
    const number = `ORD-${10001 + index}`;

    return {
      id: number,
      number,
      customerName: `${firstName} ${lastName}`,
      customerEmail:
        `${firstName}.${lastName}${index % 7 === 0 ? index % 100 : ''}@${domain}`.toLowerCase(),
      status: pickStatus(random()),
      items,
      total,
      createdAt: new Date(timestamp).toISOString(),
    };
  });
}

function compareOrders(field: OrderSortField) {
  return (a: Order, b: Order) => {
    if (field === 'total') {
      return a.total - b.total;
    }
    if (field === 'createdAt') {
      return a.createdAt.localeCompare(b.createdAt);
    }
    return a.number.localeCompare(b.number, undefined, { numeric: true });
  };
}

export interface CreateOrdersApiOptions {
  orders?: Order[];
  /** Response delay range in ms, `[300, 900]` by default */
  latency?: [number, number];
  /** Share of requests that fail, `1 / 15` by default */
  failureRate?: number;
}

export function createOrdersApi({
  orders = generateOrders(),
  latency = [300, 900],
  failureRate = 1 / 15,
}: CreateOrdersApiOptions = {}): OrdersApi {
  // The "database": a private copy the bulk actions write to
  let records = orders.map((order) => ({ ...order }));

  const request = <T>(handler: () => T) =>
    new Promise<T>((resolve, reject) => {
      const [min, max] = latency;
      setTimeout(
        () => {
          if (Math.random() < failureRate) {
            reject(new Error('The server did not respond. Try again.'));
          } else {
            resolve(handler());
          }
        },
        min + Math.random() * (max - min)
      );
    });

  const updateStatus = (ids: string[], allowed: OrderStatus[], next: OrderStatus) => {
    const idSet = new Set(ids);
    const result: BulkActionResult = { updated: [], skipped: [] };
    records = records.map((order) => {
      if (!idSet.has(order.id)) {
        return order;
      }
      if (allowed.includes(order.status)) {
        result.updated.push(order.id);
        return { ...order, status: next };
      }
      result.skipped.push(order.id);
      return order;
    });
    // Ids that no longer exist are skipped too
    const known = new Set([...result.updated, ...result.skipped]);
    result.skipped.push(...ids.filter((id) => !known.has(id)));
    return result;
  };

  return {
    fetchOrders: (query) =>
      request(() => {
        const search = query.search.trim().toLowerCase();
        const matchesOthers = records.filter((order) => {
          const day = dayjs(order.createdAt).format('YYYY-MM-DD');
          return (
            (!query.createdFrom || day >= query.createdFrom) &&
            (!query.createdTo || day <= query.createdTo) &&
            (!search ||
              order.number.toLowerCase().includes(search) ||
              order.customerName.toLowerCase().includes(search) ||
              order.customerEmail.toLowerCase().includes(search))
          );
        });

        const statusCounts = Object.fromEntries(
          ORDER_STATUSES.map((status) => [status, 0])
        ) as Record<OrderStatus, number>;
        matchesOthers.forEach((order) => {
          statusCounts[order.status] += 1;
        });

        const filtered = query.status
          ? matchesOthers.filter((order) => order.status === query.status)
          : matchesOthers;
        const sorted = [...filtered].sort(compareOrders(query.sort.field));
        if (query.sort.direction === 'desc') {
          sorted.reverse();
        }
        const offset = (query.page - 1) * query.pageSize;

        return {
          rows: sorted.slice(offset, offset + query.pageSize),
          total: filtered.length,
          statusCounts,
        };
      }),
    markAsShipped: (ids) =>
      request(() => updateStatus(ids, ACTION_ALLOWED_STATUSES.ship, 'shipped')),
    refund: (ids) => request(() => updateStatus(ids, ACTION_ALLOWED_STATUSES.refund, 'refunded')),
  };
}

/** Shared instance used by the demo */
export const ordersApi = createOrdersApi();
