import dayjs from 'dayjs';

export interface Night {
  price: number;
  booked: boolean;
}

export type Nights = Record<string, Night>;

export interface Booking {
  checkIn: string;
  /** Morning the guest leaves, the night of this date is not part of the booking */
  checkOut: string;
}

export const BASE_PRICE = 120;
export const WEEKEND_SURCHARGE = 40;
export const SUMMER_SURCHARGE = 60;

/** Holiday nights keyed by `MM-DD`, their price replaces every other rule */
export const HOLIDAY_PRICES: Record<string, number> = {
  '12-24': 260,
  '12-25': 280,
  '12-31': 320,
  '01-01': 240,
  '02-14': 210,
};

const DAYS_AHEAD = 365;

/** Start offset from today and length in nights, spread over the next 4 months */
const BOOKING_OFFSETS: [number, number][] = [
  [2, 3],
  [8, 4],
  [13, 2],
  [22, 5],
  [34, 3],
  [45, 7],
  [60, 4],
  [71, 3],
  [88, 6],
  [105, 4],
];

export function getNightPrice(date: string) {
  const day = dayjs(date);
  const holidayPrice = HOLIDAY_PRICES[day.format('MM-DD')];
  if (holidayPrice !== undefined) {
    return holidayPrice;
  }

  let price = BASE_PRICE;
  // Friday and Saturday nights
  if (day.day() === 5 || day.day() === 6) {
    price += WEEKEND_SURCHARGE;
  }
  // July and August
  if (day.month() === 6 || day.month() === 7) {
    price += SUMMER_SURCHARGE;
  }
  return price;
}

export function generateBookings(today: string): Booking[] {
  return BOOKING_OFFSETS.map(([offset, length]) => {
    const checkIn = dayjs(today).add(offset, 'day');
    return {
      checkIn: checkIn.format('YYYY-MM-DD'),
      checkOut: checkIn.add(length, 'day').format('YYYY-MM-DD'),
    };
  });
}

export function generateNights(today: string, bookings: Booking[]): Nights {
  const nights: Nights = {};
  for (let offset = 0; offset < DAYS_AHEAD; offset += 1) {
    const date = dayjs(today).add(offset, 'day').format('YYYY-MM-DD');
    nights[date] = { price: getNightPrice(date), booked: false };
  }

  bookings.forEach(({ checkIn, checkOut }) => {
    for (let night = dayjs(checkIn); night.isBefore(checkOut, 'day'); night = night.add(1, 'day')) {
      const date = night.format('YYYY-MM-DD');
      if (nights[date]) {
        nights[date].booked = true;
      }
    }
  });

  return nights;
}
