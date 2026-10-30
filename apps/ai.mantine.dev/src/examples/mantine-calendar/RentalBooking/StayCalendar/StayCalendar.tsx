import dayjs from 'dayjs';
import { useMemo, useState } from 'react';
import { Input, Text, useMatches } from '@mantine/core';
import { Calendar } from '@mantine/dates';
import type { Nights } from '../data';
import {
  formatNights,
  formatPrice,
  getCheckInError,
  getCheckOutOptions,
  isFreeNight,
  STAY_ERRORS,
  STAY_RULES,
  type Stay,
} from '../rules';
import classes from './StayCalendar.module.css';

interface StayCalendarProps {
  nights: Nights;
  value: Stay;
  onChange: (value: Stay) => void;
  /** Reason the last pick was not accepted, shown under the calendar */
  error: string | null;
  onErrorChange: (error: string | null) => void;
}

export function StayCalendar({ nights, value, onChange, error, onErrorChange }: StayCalendarProps) {
  const [hovered, setHovered] = useState<string | null>(null);
  const columns = useMatches({ base: 1, sm: 2 });
  const [checkIn, checkOut] = value;

  const today = dayjs().format('YYYY-MM-DD');
  const lastNight = useMemo(() => Object.keys(nights).sort().at(-1) ?? today, [nights, today]);
  // The guest may leave on the morning after the last priced night
  const maxDate = dayjs(lastNight).add(1, 'day').format('YYYY-MM-DD');

  const checkInErrors = useMemo(() => {
    const errors = new Map<string, string>();
    Object.keys(nights).forEach((date) => {
      const checkInError = getCheckInError(nights, date);
      if (checkInError !== null) {
        errors.set(date, checkInError);
      }
    });
    return errors;
  }, [nights]);

  const pickingCheckOut = checkIn !== null && checkOut === null;
  const checkOutOptions = useMemo(
    () =>
      checkIn !== null && checkOut === null ? getCheckOutOptions(nights, checkIn, maxDate) : null,
    [nights, checkIn, checkOut, maxDate]
  );

  const getCheckOutOption = (date: string) =>
    checkOutOptions !== null && checkIn !== null && date > checkIn
      ? checkOutOptions.get(date)
      : undefined;

  const getUnavailableReason = (date: string) => {
    const option = getCheckOutOption(date);
    if (option) {
      return option.error;
    }
    if (date === checkIn) {
      return null;
    }
    return checkInErrors.get(date) ?? (date > lastNight ? STAY_ERRORS.unavailable : null);
  };

  const hoveredOption = hovered !== null ? getCheckOutOption(hovered) : undefined;
  const end = hoveredOption && hoveredOption.error === null ? hovered : checkOut;
  const inStay = (date: string) =>
    checkIn !== null && end !== null && date >= checkIn && date <= end;

  const handleClick = (date: string) => {
    if (pickingCheckOut && date === checkIn) {
      onChange([null, null]);
      return;
    }

    const option = getCheckOutOption(date);
    const reason = option ? option.error : getUnavailableReason(date);
    if (reason !== null) {
      onErrorChange(reason);
      return;
    }

    onErrorChange(null);
    onChange(option ? [checkIn, date] : [date, null]);
  };

  const handleHover = (date: string) => {
    setHovered(date);
    if (error !== null && date !== hovered) {
      onErrorChange(null);
    }
  };

  const getLabel = (date: string) => {
    const parts = [dayjs(date).format('dddd, D MMMM YYYY')];
    if (date === checkIn) {
      parts.push('check-in');
    }
    if (date === checkOut) {
      parts.push('check-out');
    }

    const night = nights[date];
    if (night?.booked) {
      parts.push('booked');
    } else if (night) {
      parts.push(`${formatPrice(night.price)} per night`);
    }

    const option = getCheckOutOption(date);
    if (option) {
      parts.push(
        option.error === null
          ? `check-out for ${formatNights(option.nights)}, ${formatPrice(option.total)} in total`
          : `unavailable for check-out: ${option.error}`
      );
    } else {
      const reason = getUnavailableReason(date);
      if (reason !== null && !night?.booked) {
        parts.push(`unavailable for check-in: ${reason}`);
      }
    }

    return parts.join(', ');
  };

  const hoverReason = hovered !== null ? getUnavailableReason(hovered) : null;
  const hint =
    hoverReason ??
    (hoveredOption
      ? `${formatNights(hoveredOption.nights)} · ${formatPrice(hoveredOption.total)}`
      : STAY_RULES);

  return (
    <div className={classes.root}>
      <Calendar
        numberOfColumns={columns}
        hideOutsideDates
        withCellSpacing={false}
        weekendDays={[]}
        minDate={today}
        maxDate={maxDate}
        defaultDate={checkIn ?? today}
        ariaLabels={{ nextMonth: 'Next month', previousMonth: 'Previous month' }}
        classNames={{ day: classes.day }}
        onMouseLeave={() => setHovered(null)}
        getDayAriaLabel={getLabel}
        getDayProps={(date) => {
          const unavailable = getUnavailableReason(date) !== null;
          return {
            selected: date === checkIn || date === checkOut,
            inRange: inStay(date),
            firstInRange: date === checkIn,
            lastInRange: date === end,
            ...(unavailable ? { 'aria-disabled': true, 'data-unavailable': true } : {}),
            ...(nights[date]?.booked ? { 'data-booked': true } : {}),
            onClick: () => handleClick(date),
            onMouseEnter: () => handleHover(date),
            onFocus: () => handleHover(date),
          };
        }}
        renderDay={(date) => (
          <div>
            <div>{dayjs(date).date()}</div>
            {isFreeNight(nights, date) && (
              <div className={classes.price}>{formatPrice(nights[date].price)}</div>
            )}
          </div>
        )}
      />

      <div className={classes.message}>
        {error !== null ? (
          <Input.Error role="alert">{error}</Input.Error>
        ) : (
          <Text size="sm">{hint}</Text>
        )}
      </div>
    </div>
  );
}
