import { formatTimestamp, generateLogs, LEVELS, SERVICES } from './log-data';

it('generates 50,000 deterministic entries within a fixed 24-hour window', () => {
  const logs = generateLogs();
  expect(logs).toHaveLength(50_000);
  expect(logs[0].timestamp).toBe('2026-11-06T12:00:00.000Z');
  expect(new Set(logs.map((log) => log.id)).size).toBe(logs.length);
  expect(
    logs.every((log, index) => index === 0 || log.timestamp <= logs[index - 1].timestamp)
  ).toBe(true);
  expect(Date.parse(logs.at(-1)!.timestamp)).toBeGreaterThanOrEqual(
    Date.parse(logs[0].timestamp) - 86_400_000
  );
  expect(generateLogs(20)).toEqual(generateLogs(20));
});

it('creates valid levels, services, durations and compact JSON payloads', () => {
  const logs = generateLogs(200);
  expect(logs.every((log) => LEVELS.includes(log.level))).toBe(true);
  expect(logs.every((log) => SERVICES.includes(log.service))).toBe(true);
  expect(logs.every((log) => log.duration >= 0 && Number.isInteger(log.duration))).toBe(true);
  expect(
    logs.every(
      (log) => Object.keys(log.payload).length >= 3 && Object.keys(log.payload).length <= 10
    )
  ).toBe(true);
});

it('formats timestamps with millisecond precision', () => {
  expect(formatTimestamp('2026-11-06T12:00:01.234Z')).toBe('2026-11-06 12:00:01.234');
});
