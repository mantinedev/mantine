export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export type LogPayload = Record<string, unknown>;

export interface LogEntry {
  id: string;
  timestamp: number;
  level: LogLevel;
  service: string;
  message: string;
  requestId: string;
  durationMs: number;
  payload: LogPayload;
}

export const LOG_LEVELS: LogLevel[] = ['debug', 'info', 'warn', 'error'];

export const SERVICES = [
  'api-gateway',
  'auth',
  'billing',
  'checkout',
  'inventory',
  'notifications',
  'search',
  'users',
];

export const LOG_COUNT = 50_000;
export const LOG_SEED = 20261030;

const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;

type Random = () => number;

// mulberry32: small, fast and deterministic for a given seed
function createRandom(seed: number): Random {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const int = (random: Random, min: number, max: number) =>
  min + Math.floor(random() * (max - min + 1));
const pick = <T>(random: Random, items: readonly T[]): T =>
  items[Math.floor(random() * items.length)];
const hex = (random: Random, length: number) =>
  Array.from({ length }, () => Math.floor(random() * 16).toString(16)).join('');

const PATHS = [
  '/v1/orders',
  '/v1/cart',
  '/v1/users/me',
  '/v1/products',
  '/v1/invoices',
  '/v1/search',
  '/v1/sessions',
];
const METHODS = ['GET', 'GET', 'GET', 'POST', 'PUT', 'DELETE'];
const REGIONS = ['eu-west-1', 'eu-central-1', 'us-east-1', 'us-west-2', 'ap-southeast-1'];
const TABLES = ['orders', 'users', 'sessions', 'invoices', 'stock_levels', 'payments'];
const PROVIDERS = ['stripe', 'adyen', 'paypal'];
const CHANNELS = ['email', 'sms', 'push'];
const QUERIES = [
  'running shoes',
  'usb-c cable',
  'wireless headphones',
  'desk lamp',
  'coffee grinder',
  'yoga mat',
];

const FILLERS: Record<string, (random: Random) => string> = {
  user: (random) => `usr_${hex(random, 8)}`,
  order: (random) => `ord_${hex(random, 10)}`,
  sku: (random) => `SKU-${int(random, 10000, 99999)}`,
  path: (random) => pick(random, PATHS),
  method: (random) => pick(random, METHODS),
  status: (random) =>
    String(pick(random, [200, 201, 204, 400, 401, 403, 404, 409, 422, 500, 502, 503])),
  n: (random) => String(int(random, 2, 250)),
  ms: (random) => String(int(random, 200, 9000)),
  table: (random) => pick(random, TABLES),
  provider: (random) => pick(random, PROVIDERS),
  channel: (random) => pick(random, CHANNELS),
  query: (random) => pick(random, QUERIES),
  region: (random) => pick(random, REGIONS),
  amount: (random) => (int(random, 500, 250000) / 100).toFixed(2),
  host: (random) => `10.${int(random, 0, 255)}.${int(random, 0, 255)}.${int(random, 1, 254)}`,
  pct: (random) => String(int(random, 70, 99)),
};

const COMMON: Record<LogLevel, string[]> = {
  debug: [
    'Cache lookup for key {user}:profile returned miss',
    'Acquired connection from pool ({n} idle)',
    'Feature flag evaluation completed for {user}',
    'Serialized response body in {n} ms',
  ],
  info: [
    'Request completed {method} {path} {status}',
    'Health check passed for {region}',
    'Configuration reloaded from remote store',
  ],
  warn: [
    'Slow query on table {table} took {ms} ms',
    'Retrying request to {host} (attempt {n})',
    'Connection pool usage at {pct}%, consider raising the limit',
  ],
  error: [
    'Upstream {host} timed out after {ms} ms',
    'Unhandled exception while processing {method} {path}: TypeError: Cannot read properties of undefined (reading "id") at handler (/srv/app/dist/routes/index.js:{n}:17) at processTicksAndRejections (node:internal/process/task_queues:95:5)',
  ],
};

const BY_SERVICE: Record<string, Partial<Record<LogLevel, string[]>>> = {
  'api-gateway': {
    info: [
      'Routed {method} {path} to upstream {host}',
      'Rate limit window reset for client {user}',
    ],
    warn: ['Client {user} is close to the rate limit ({n} requests left)'],
    error: ['Circuit breaker opened for upstream {host} after {n} consecutive failures'],
  },
  auth: {
    info: [
      'User {user} signed in',
      'Session refreshed for {user}',
      'Password reset email requested for {user}',
    ],
    warn: [
      'Failed sign-in attempt for {user} from {host}',
      'Token for {user} expires in less than 5 minutes',
    ],
    error: [
      'Signature verification failed for token issued to {user}: key id not found in the JWKS response of the identity provider',
    ],
  },
  billing: {
    info: [
      'Invoice generated for order {order} ({amount} EUR)',
      'Payment captured via {provider} for {order}',
    ],
    warn: ['Payment provider {provider} responded slowly ({ms} ms)'],
    error: ['Payment declined by {provider} for order {order}: card_declined (insufficient_funds)'],
  },
  checkout: {
    info: [
      'Checkout started for cart of {user}',
      'Order {order} placed with {n} items',
      'Shipping rates calculated for {region}',
    ],
    warn: ['Coupon validation took {ms} ms for {order}'],
    error: [
      'Failed to reserve stock for order {order}: inventory service returned {status}, the customer was shown a generic error and the cart was kept for retry',
    ],
  },
  inventory: {
    info: ['Stock level updated for {sku}', 'Reservation released for {order}'],
    warn: ['Stock for {sku} below threshold ({n} left)'],
    error: ['Deadlock detected while updating stock_levels for {sku}, transaction rolled back'],
  },
  notifications: {
    info: ['Sent {channel} notification to {user}', 'Queued {n} {channel} notifications'],
    warn: ['Delivery of {channel} to {user} deferred by the provider'],
    error: [
      'Template rendering failed for {channel} notification to {user}: missing variable "order.total" in template order_confirmation_v3',
    ],
  },
  search: {
    info: ['Query "{query}" returned {n} results', 'Index segment merged on {host}'],
    warn: ['Query "{query}" exceeded the soft time limit ({ms} ms)'],
    error: ['Search cluster {region} returned partial results: {n} shards failed'],
  },
  users: {
    info: ['Profile updated for {user}', 'Created account {user}', 'Avatar uploaded for {user}'],
    warn: ['Email for {user} bounced, marking address as unverified'],
    error: [
      'Failed to write profile for {user} to table users: duplicate key value violates unique constraint "users_email_key"',
    ],
  },
};

function fillTemplate(template: string, random: Random) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => FILLERS[key]?.(random) ?? key);
}

function pickLevel(random: Random): LogLevel {
  const value = random();
  if (value < 0.2) {
    return 'debug';
  }
  if (value < 0.8) {
    return 'info';
  }
  return value < 0.93 ? 'warn' : 'error';
}

function pickDuration(random: Random, level: LogLevel) {
  // Log-normal-ish: most requests are fast, a long tail is slow; errors skew slower
  const base = Math.exp(random() * 6.5);
  const factor = level === 'error' ? 3 : level === 'warn' ? 2 : 1;
  return Math.max(1, Math.round(base * factor));
}

const PAYLOAD_FIELDS: Record<
  string,
  (random: Random, entry: { service: string; durationMs: number }) => unknown
> = {
  host: (random) => FILLERS.host(random),
  region: (random) => FILLERS.region(random),
  method: (random) => FILLERS.method(random),
  path: (random) => FILLERS.path(random),
  statusCode: (random) => Number(FILLERS.status(random)),
  userId: (random) => FILLERS.user(random),
  orderId: (random) => FILLERS.order(random),
  traceId: (random) => hex(random, 32),
  spanId: (random) => hex(random, 16),
  attempt: (random) => int(random, 1, 5),
  cacheHit: (random) => random() < 0.6,
  bytes: (random) => int(random, 120, 512000),
  version: (random) => `${int(random, 1, 4)}.${int(random, 0, 20)}.${int(random, 0, 9)}`,
  client: (random) => ({
    ip: FILLERS.host(random),
    userAgent: pick(random, [
      'Mozilla/5.0 (Macintosh)',
      'Mozilla/5.0 (Windows NT 10.0)',
      'okhttp/4.12.0',
      'curl/8.4.0',
    ]),
  }),
  tags: (random) =>
    Array.from({ length: int(random, 1, 3) }, () =>
      pick(random, ['beta', 'canary', 'internal', 'mobile', 'web'])
    ),
  db: (random, entry) => ({
    table: FILLERS.table(random),
    rows: int(random, 0, 500),
    queryMs: Math.round(entry.durationMs * random()),
  }),
};

const PAYLOAD_KEYS = Object.keys(PAYLOAD_FIELDS);

function createPayload(random: Random, entry: { service: string; durationMs: number }): LogPayload {
  const keys = [...PAYLOAD_KEYS];
  for (let index = keys.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [keys[index], keys[swap]] = [keys[swap], keys[index]];
  }
  const payload: LogPayload = { service: entry.service };
  keys.slice(0, int(random, 2, 9)).forEach((key) => {
    payload[key] = PAYLOAD_FIELDS[key](random, entry);
  });
  return payload;
}

export interface GenerateLogsOptions {
  count?: number;
  seed?: number;
  /** End of the 24 hour window, rounded down to the hour so that reloads within an hour show the same timestamps */
  now?: number;
}

/** Generates log entries over the 24 hours before `now`, newest first. The same seed always gives the same entries. */
export function generateLogs({
  count = LOG_COUNT,
  seed = LOG_SEED,
  now = Date.now(),
}: GenerateLogsOptions = {}): LogEntry[] {
  const random = createRandom(seed);
  const end = Math.floor(now / HOUR_MS) * HOUR_MS;
  const offsets = Array.from({ length: count }, () => Math.floor(random() * DAY_MS)).sort(
    (a, b) => a - b
  );

  return offsets.map((offset, index) => {
    const level = pickLevel(random);
    const service = pick(random, SERVICES);
    const templates = [...COMMON[level], ...(BY_SERVICE[service][level] ?? [])];
    const durationMs = pickDuration(random, level);
    return {
      id: `log-${index}`,
      timestamp: end - offset,
      level,
      service,
      message: fillTemplate(pick(random, templates), random),
      requestId: `req-${hex(random, 12)}`,
      durationMs,
      payload: createPayload(random, { service, durationMs }),
    };
  });
}
