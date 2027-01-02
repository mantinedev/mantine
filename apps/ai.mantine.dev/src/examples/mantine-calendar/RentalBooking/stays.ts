import dayjs from 'dayjs';

export interface Night {
  price: number;
  booked: boolean;
  holiday: boolean;
}

export interface Availability {
  today: string;
  lastNight: string;
  lastCheckout: string;
  nights: Record<string, Night>;
}

export interface Stay {
  checkIn: string;
  checkOut: string;
  nights: number;
  total: number;
}

const key = (date: dayjs.Dayjs) => date.format('YYYY-MM-DD');

export function createAvailability(now = dayjs()): Availability {
  const start = now.startOf('day');
  const lastCheckout = start.add(12, 'month');
  const booked = new Set<string>();
  const bookings = [
    [5, 7],
    [14, 16],
    [24, 27],
    [35, 38],
    [46, 48],
    [57, 60],
    [69, 72],
    [81, 84],
    [96, 98],
    [109, 112],
  ];
  for (const [first, last] of bookings) {
    for (let offset = first; offset < last; offset += 1) {
      booked.add(key(start.add(offset, 'day')));
    }
  }

  const holidays = new Set<string>([
    key(start.add(20, 'day')),
    ...[start.year(), start.year() + 1].flatMap((year) => [
      `${year}-01-01`,
      `${year}-07-04`,
      `${year}-12-25`,
    ]),
  ]);
  const nights: Record<string, Night> = {};
  for (let date = start; date.isBefore(lastCheckout); date = date.add(1, 'day')) {
    const dateKey = key(date);
    const holiday = holidays.has(dateKey);
    nights[dateKey] = {
      price:
        130 +
        ([5, 6].includes(date.day()) ? 35 : 0) +
        ([6, 7].includes(date.month()) ? 45 : 0) +
        (holiday ? 65 : 0),
      booked: booked.has(dateKey),
      holiday,
    };
  }

  return {
    today: key(start),
    lastNight: key(lastCheckout.subtract(1, 'day')),
    lastCheckout: key(lastCheckout),
    nights,
  };
}

export function isFreeStart(data: Availability, date: string) {
  return Boolean(data.nights[date] && !data.nights[date].booked);
}

export function getStayError(data: Availability, start: string, end: string): string | null {
  if (end <= start) {
    return 'Check-out must be after check-in';
  }
  const length = dayjs(end).diff(dayjs(start), 'day');
  if (length > 21) {
    return 'A stay can be at most 21 nights';
  }

  let includesSaturday = false;
  for (let offset = 0; offset < length; offset += 1) {
    const date = key(dayjs(start).add(offset, 'day'));
    const night = data.nights[date];
    if (!night || night.booked) {
      return 'This stay crosses a booked night';
    }
    if (dayjs(date).day() === 6) {
      includesSaturday = true;
    }
  }

  if (includesSaturday && length < 3) {
    return 'Stays including a Saturday are at least 3 nights';
  }
  if (length < 2) {
    return 'Stay at least 2 nights';
  }
  return null;
}

export function getStay(data: Availability, start: string, end: string): Stay | null {
  if (getStayError(data, start, end)) {
    return null;
  }
  const nights = dayjs(end).diff(dayjs(start), 'day');
  let total = 0;
  for (let offset = 0; offset < nights; offset += 1) {
    total += data.nights[key(dayjs(start).add(offset, 'day'))].price;
  }
  return { checkIn: start, checkOut: end, nights, total };
}

export function firstBookedAfter(data: Availability, start: string) {
  for (let offset = 1; offset <= 21; offset += 1) {
    const date = key(dayjs(start).add(offset, 'day'));
    if (!data.nights[date] || data.nights[date].booked) {
      return date;
    }
  }
  return data.lastCheckout;
}
