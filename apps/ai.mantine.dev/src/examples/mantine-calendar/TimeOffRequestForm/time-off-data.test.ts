import dayjs from 'dayjs';
import { countWorkingDays, createTimeOffData, isBlackout, periodError } from './time-off-data';

const data = createTimeOffData(dayjs('2026-11-04'));

it('generates holiday names for both years, 15 teammate absences and three statuses', () => {
  expect(data.holidays['2026-11-26']).toBe('Thanksgiving');
  expect(data.holidays['2027-12-25']).toBe('Christmas Day');
  expect(data.absences).toHaveLength(15);
  expect(new Set(data.absences.map((absence) => absence.name)).size).toBe(6);
  expect(data.requests.map((request) => request.status)).toEqual([
    'approved',
    'pending',
    'rejected',
  ]);
});

it('excludes weekends and holidays from working days and halves a working endpoint', () => {
  expect(countWorkingDays('2026-11-25', '2026-11-30', data.holidays)).toBe(3);
  expect(countWorkingDays('2026-11-25', '2026-11-30', data.holidays, 'first')).toBe(2.5);
  expect(countWorkingDays('2026-11-25', '2026-11-30', data.holidays, 'last')).toBe(2.5);
  expect(countWorkingDays('2026-11-26', '2026-11-29', data.holidays, 'first')).toBe(1);
});

it('rejects a past start and an overlap with pending or approved requests, but permits rejected requests', () => {
  expect(periodError('vacation', '2026-11-03', '2026-11-05', data.requests, data)).toMatch(/past/);
  expect(periodError('sick', '2026-11-02', '2026-11-03', data.requests, data)).toBeNull();
  expect(periodError('unpaid', '2026-11-02', '2026-11-03', data.requests, data)).toBeNull();
  expect(periodError('unpaid', '2026-11-11', '2026-11-12', data.requests, data)).toMatch(
    /approved/
  );
  expect(periodError('sick', '2026-11-24', '2026-11-25', data.requests, data)).toMatch(/pending/);
  expect(periodError('unpaid', '2026-12-04', '2026-12-05', data.requests, data)).toBeNull();
});

it('blocks vacation during the last seven days of a quarter and over balance only for vacation', () => {
  expect(isBlackout('2026-12-25')).toBe(true);
  expect(isBlackout('2027-03-25')).toBe(true);
  expect(periodError('vacation', '2026-12-24', '2026-12-28', data.requests, data)).toMatch(
    /quarter close/i
  );
  expect(periodError('sick', '2026-12-24', '2026-12-28', data.requests, data)).toBeNull();
  expect(periodError('vacation', '2027-01-04', '2027-01-25', data.requests, data)).toMatch(
    /balance/
  );
  expect(periodError('unpaid', '2027-01-04', '2027-01-25', data.requests, data)).toBeNull();
});

it('requires a working day even for unpaid or sick leave', () => {
  expect(periodError('unpaid', '2026-11-07', '2026-11-08', data.requests, data)).toMatch(
    /working day/
  );
});
