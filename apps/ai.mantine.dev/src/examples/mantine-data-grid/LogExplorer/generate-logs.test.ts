import { generateLogs, LOG_LEVELS, SERVICES } from './generate-logs';

const NOW = new Date(2026, 9, 30, 12, 30).getTime();
const WINDOW_END = new Date(2026, 9, 30, 12, 0).getTime();
const DAY_MS = 24 * 60 * 60 * 1000;

describe('generateLogs', () => {
  it('generates 50,000 entries by default', () => {
    expect(generateLogs({ now: NOW })).toHaveLength(50_000);
  });

  it('returns the same entries for the same seed', () => {
    expect(generateLogs({ count: 500, now: NOW })).toEqual(generateLogs({ count: 500, now: NOW }));
  });

  it('returns different entries for another seed', () => {
    const [first] = generateLogs({ count: 1, seed: 1, now: NOW });
    const [second] = generateLogs({ count: 1, seed: 2, now: NOW });
    expect(first.requestId).not.toBe(second.requestId);
  });

  it('orders entries newest first', () => {
    const timestamps = generateLogs({ count: 2000, now: NOW }).map((entry) => entry.timestamp);
    expect(timestamps).toEqual([...timestamps].sort((a, b) => b - a));
  });

  it('places entries within the 24 hours before the start of the current hour', () => {
    const logs = generateLogs({ count: 2000, now: NOW });
    logs.forEach((entry) => {
      expect(entry.timestamp).toBeLessThanOrEqual(WINDOW_END);
      expect(entry.timestamp).toBeGreaterThan(WINDOW_END - DAY_MS);
    });
  });

  it('uses the four levels and eight services', () => {
    const logs = generateLogs({ count: 5000, now: NOW });
    expect(new Set(logs.map((entry) => entry.level))).toEqual(new Set(LOG_LEVELS));
    expect(new Set(logs.map((entry) => entry.service))).toEqual(new Set(SERVICES));
    expect(SERVICES).toHaveLength(8);
  });

  it('gives every entry a payload of 3 to 10 fields', () => {
    const sizes = generateLogs({ count: 5000, now: NOW }).map(
      (entry) => Object.keys(entry.payload).length
    );
    expect(Math.min(...sizes)).toBe(3);
    expect(Math.max(...sizes)).toBe(10);
  });

  it('gives every entry a request id and a positive duration', () => {
    generateLogs({ count: 2000, now: NOW }).forEach((entry) => {
      expect(entry.requestId).toMatch(/^req-[0-9a-f]{12}$/);
      expect(entry.durationMs).toBeGreaterThan(0);
    });
  });
});
