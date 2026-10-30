import dayjs from 'dayjs';
import { generateBookings, generateNights, getNightPrice } from './data';
import { getCheckInError, getStayError, getStaySummary, STAY_ERRORS } from './rules';

// Monday, 2 November 2026
const TODAY = '2026-11-02';
const nights = generateNights(TODAY, [{ checkIn: '2026-11-05', checkOut: '2026-11-07' }]);

describe('nightly prices', () => {
  it('uses the base price on weekdays', () => {
    expect(getNightPrice('2026-11-03')).toBe(120);
  });

  it('charges more on Friday and Saturday nights', () => {
    expect(getNightPrice('2026-11-06')).toBe(160);
    expect(getNightPrice('2026-11-07')).toBe(160);
  });

  it('charges more in July and August', () => {
    expect(getNightPrice('2027-07-13')).toBe(180);
  });

  it('gives holiday nights their own price', () => {
    expect(getNightPrice('2026-12-25')).toBe(280);
  });
});

describe('generated data', () => {
  it('has prices for the next 12 months starting today', () => {
    const dates = Object.keys(nights).sort();
    expect(dates[0]).toBe(TODAY);
    expect(dates).toHaveLength(365);
  });

  it('spreads about 10 bookings over the next 4 months', () => {
    const bookings = generateBookings(TODAY);
    expect(bookings).toHaveLength(10);
    bookings.forEach((booking) => {
      expect(booking.checkIn > TODAY).toBe(true);
      expect(dayjs(booking.checkOut).diff(TODAY, 'month', true)).toBeLessThanOrEqual(4);
    });
  });

  it('generates bookings that do not overlap', () => {
    const bookings = generateBookings(TODAY);
    bookings.slice(1).forEach((booking, index) => {
      expect(booking.checkIn >= bookings[index].checkOut).toBe(true);
    });
  });
});

describe('stay rules', () => {
  it('accepts a two-night weekday stay', () => {
    expect(getStayError(nights, '2026-11-02', '2026-11-04')).toBeNull();
  });

  it('accepts a check-out on a booked night', () => {
    expect(getStayError(nights, '2026-11-02', '2026-11-05')).toBeNull();
  });

  it('rejects a stay that includes a booked night', () => {
    expect(getStayError(nights, '2026-11-04', '2026-11-08')).toBe(STAY_ERRORS.booked);
  });

  it('rejects a one-night stay', () => {
    expect(getStayError(nights, '2026-11-02', '2026-11-03')).toBe(STAY_ERRORS.tooShort);
  });

  it('rejects a two-night stay with a Saturday night', () => {
    expect(getStayError(nights, '2026-11-14', '2026-11-16')).toBe(STAY_ERRORS.saturday);
  });

  it('rejects a stay of 22 nights', () => {
    expect(getStayError(nights, '2026-11-12', '2026-12-04')).toBe(STAY_ERRORS.tooLong);
  });

  it('does not start a stay on a night followed by a booking', () => {
    expect(getCheckInError(nights, '2026-11-04')).toBe(STAY_ERRORS.tooShort);
  });

  it('does not start a stay on a Saturday followed by only one free night', () => {
    const withSunday = generateNights(TODAY, [{ checkIn: '2026-11-16', checkOut: '2026-11-18' }]);
    expect(getCheckInError(withSunday, '2026-11-14')).toBe(STAY_ERRORS.saturday);
  });

  it('sums the prices of every night of the stay', () => {
    expect(getStaySummary(nights, '2026-11-12', '2026-11-15').total).toBe(120 + 160 + 160);
  });
});
