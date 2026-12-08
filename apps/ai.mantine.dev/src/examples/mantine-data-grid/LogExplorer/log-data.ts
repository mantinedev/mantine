export const LEVELS = ['debug', 'info', 'warn', 'error'] as const;
export const SERVICES = [
  'gateway',
  'auth',
  'billing',
  'catalog',
  'checkout',
  'search',
  'worker',
  'notifications',
] as const;

export type LogLevel = (typeof LEVELS)[number];
export type Service = (typeof SERVICES)[number];

export interface LogEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  service: Service;
  message: string;
  requestId: string;
  duration: number;
  payload: Record<string, string | number | boolean>;
}

const ANCHOR = Date.parse('2026-11-06T12:00:00.000Z');
const MESSAGES = [
  'Request completed after cache lookup',
  'Authentication token refreshed for active session',
  'Upstream request timed out while fetching account details',
  'Inventory reservation could not be confirmed',
  'Job retry scheduled after transient network failure',
  'Payment authorization completed for order',
  'Search index updated with new documents',
  'Response latency exceeded the expected threshold',
  'Notification delivery was delayed by the queue',
  'Batch processing finished with partial results',
];

function seededRandom(seed: number) {
  let value = seed;
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

export function generateLogs(count = 50_000, seed = 17): LogEntry[] {
  const random = seededRandom(seed);
  return Array.from({ length: count }, (_, index) => {
    const level = LEVELS[Math.min(3, Math.floor(random() * 4))];
    const service = SERVICES[Math.floor(random() * SERVICES.length)];
    const timestamp = new Date(
      ANCHOR - Math.floor((index * 86_399_999) / Math.max(count - 1, 1))
    ).toISOString();
    const requestId = `req-${(index + 10_000).toString(36).padStart(6, '0')}`;
    const route = ['/api/orders', '/api/users', '/api/search', '/api/inventory'][index % 4];
    const payload: LogEntry['payload'] = {
      route,
      region: ['us-east', 'eu-west', 'ap-south'][index % 3],
      attempt: (index % 4) + 1,
    };
    const extra = ['status', 'pod', 'cacheHit', 'bytes', 'trace', 'queue', 'retryCount'];
    for (let field = 0; field < index % 8; field += 1) {
      const key = extra[field];
      payload[key] =
        key === 'cacheHit'
          ? index % 2 === 0
          : key === 'bytes' || key === 'retryCount'
            ? Math.floor(random() * 10_000)
            : `${key}-${index % 29}`;
    }
    return {
      id: `log-${index}`,
      timestamp,
      level,
      service,
      message: `${MESSAGES[index % MESSAGES.length]} · ${route} · operation ${index + 1}`,
      requestId,
      duration: Math.round(8 + random() * 1800),
      payload,
    };
  });
}

export function formatTimestamp(value: string): string {
  const date = new Date(value);
  const calendar = date.toISOString().slice(0, 10);
  const time = date.toISOString().slice(11, 23);
  return `${calendar} ${time}`;
}
