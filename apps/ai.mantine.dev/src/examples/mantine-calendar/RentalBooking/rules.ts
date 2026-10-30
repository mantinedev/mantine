import dayjs from 'dayjs';
import type { Nights } from './data';

export const MIN_NIGHTS = 2;
export const SATURDAY_MIN_NIGHTS = 3;
export const MAX_NIGHTS = 21;

export const STAY_ERRORS = {
  booked: 'Stays cannot include booked nights',
  nightBooked: 'This night is already booked',
  unavailable: 'This night is not available',
  tooLong: `Stays are at most ${MAX_NIGHTS} nights`,
  saturday: `Stays including a Saturday are at least ${SATURDAY_MIN_NIGHTS} nights`,
  tooShort: `Stays are at least ${MIN_NIGHTS} nights`,
};

export const STAY_RULES = `Stays are ${MIN_NIGHTS} to ${MAX_NIGHTS} nights, at least ${SATURDAY_MIN_NIGHTS} when they include a Saturday`;

/** `[checkIn, checkOut]`, check-out is the morning the guest leaves */
export type Stay = [string | null, string | null];

export interface CheckOutOption {
  /** Reason the day cannot be the check-out, `null` when it can */
  error: string | null;
  nights: number;
  total: number;
}

export interface StaySummary {
  checkIn: string;
  checkOut: string;
  nights: { date: string; price: number }[];
  total: number;
}

const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export const formatPrice = (value: number) => priceFormatter.format(value);

export const formatNights = (count: number) => `${count} ${count === 1 ? 'night' : 'nights'}`;

export const isFreeNight = (nights: Nights, date: string) =>
  nights[date] !== undefined && !nights[date].booked;

function getRuleError(count: number, withSaturday: boolean, withBooked: boolean) {
  if (withBooked) {
    return STAY_ERRORS.booked;
  }
  if (count > MAX_NIGHTS) {
    return STAY_ERRORS.tooLong;
  }
  if (withSaturday && count < SATURDAY_MIN_NIGHTS) {
    return STAY_ERRORS.saturday;
  }
  if (count < MIN_NIGHTS) {
    return STAY_ERRORS.tooShort;
  }
  return null;
}

/**
 * Every possible check-out after `checkIn` up to `lastDate`, with the reason it is not
 * accepted, the number of nights and the total price. Walks the nights once.
 */
export function getCheckOutOptions(nights: Nights, checkIn: string, lastDate: string) {
  const options = new Map<string, CheckOutOption>();
  let count = 0;
  let total = 0;
  let withSaturday = false;
  let withBooked = false;

  for (let night = dayjs(checkIn); ; night = night.add(1, 'day')) {
    const checkOut = night.add(1, 'day').format('YYYY-MM-DD');
    if (checkOut > lastDate) {
      break;
    }

    const date = night.format('YYYY-MM-DD');
    count += 1;
    total += nights[date]?.price ?? 0;
    withSaturday = withSaturday || night.day() === 6;
    withBooked = withBooked || !isFreeNight(nights, date);

    const error = getRuleError(count, withSaturday, withBooked);
    options.set(checkOut, { error, nights: count, total });

    // Past a booked night or the maximum length nothing can become valid again
    if (withBooked || count > MAX_NIGHTS) {
      let rest = dayjs(checkOut).add(1, 'day');
      while (!rest.isAfter(lastDate, 'day')) {
        options.set(rest.format('YYYY-MM-DD'), { error, nights: 0, total: 0 });
        rest = rest.add(1, 'day');
      }
      break;
    }
  }

  return options;
}

/** Reason a stay cannot start on `date`, `null` when at least one valid check-out exists */
export function getCheckInError(nights: Nights, date: string) {
  if (nights[date] === undefined) {
    return STAY_ERRORS.unavailable;
  }
  if (nights[date].booked) {
    return STAY_ERRORS.nightBooked;
  }

  let count = 0;
  let withSaturday = false;
  for (let night = dayjs(date); count < SATURDAY_MIN_NIGHTS; night = night.add(1, 'day')) {
    const nightDate = night.format('YYYY-MM-DD');
    if (!isFreeNight(nights, nightDate)) {
      // The longest stay possible from this date breaks a minimum length rule
      return getRuleError(count, withSaturday, false);
    }
    count += 1;
    withSaturday = withSaturday || night.day() === 6;
    if (getRuleError(count, withSaturday, false) === null) {
      return null;
    }
  }
  return null;
}

/** Reason the stay is not accepted, `null` when it follows every rule */
export function getStayError(nights: Nights, checkIn: string, checkOut: string) {
  const option = getCheckOutOptions(nights, checkIn, checkOut).get(checkOut);
  return option ? option.error : STAY_ERRORS.tooShort;
}

export function getStaySummary(nights: Nights, checkIn: string, checkOut: string): StaySummary {
  const stayNights: StaySummary['nights'] = [];
  for (let night = dayjs(checkIn); night.isBefore(checkOut, 'day'); night = night.add(1, 'day')) {
    const date = night.format('YYYY-MM-DD');
    stayNights.push({ date, price: nights[date]?.price ?? 0 });
  }
  return {
    checkIn,
    checkOut,
    nights: stayNights,
    total: stayNights.reduce((sum, night) => sum + night.price, 0),
  };
}
