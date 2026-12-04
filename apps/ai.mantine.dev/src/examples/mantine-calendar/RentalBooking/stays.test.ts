import dayjs from 'dayjs';
import { createAvailability, getStay, getStayError, isFreeStart } from './stays';

const data = createAvailability(dayjs('2026-11-04'));
const date = (days: number) => dayjs(data.today).add(days, 'day').format('YYYY-MM-DD');

describe('rental availability', () => {
  it('generates one year of nightly prices with ten future bookings', () => {
    expect(Object.keys(data.nights)).toHaveLength(365);
    expect(data.lastCheckout).toBe('2027-11-04');
    expect(isFreeStart(data, date(5))).toBe(false);
    expect(isFreeStart(data, date(7))).toBe(true);
    expect(data.nights[date(5)].price).toBeGreaterThan(0);
  });

  it('raises weekend, summer and holiday prices independently', () => {
    expect(data.nights['2026-11-06'].price).toBe(165);
    expect(data.nights['2027-07-06'].price).toBe(175);
    expect(data.nights['2026-12-25'].price).toBe(230);
    expect(data.nights['2026-12-25'].holiday).toBe(true);
  });

  it('requires two nights unless Saturday is included', () => {
    expect(getStayError(data, '2026-11-04', '2026-11-05')).toBe('Stay at least 2 nights');
    expect(getStayError(data, '2026-11-06', '2026-11-08')).toBe(
      'Stays including a Saturday are at least 3 nights'
    );
    expect(getStayError(data, '2026-11-04', '2026-11-06')).toBeNull();
  });

  it('allows check-out on a booked night but never a stay crossing it', () => {
    expect(getStayError(data, '2026-11-06', '2026-11-09')).toBeNull();
    expect(getStayError(data, '2026-11-06', '2026-11-11')).toBe('This stay crosses a booked night');
  });

  it('rejects a stay longer than 21 nights and totals accepted nights only', () => {
    expect(getStayError(data, date(113), date(135))).toBe('A stay can be at most 21 nights');
    expect(getStay(data, '2026-11-04', '2026-11-06')).toEqual({
      checkIn: '2026-11-04',
      checkOut: '2026-11-06',
      nights: 2,
      total: 260,
    });
  });
});
