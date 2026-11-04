import dayjs from 'dayjs';
import { useMemo, useState } from 'react';
import { Button, Group, Stack, Surface, Text, Title, useMatches } from '@mantine/core';
import { Calendar } from '@mantine/dates';
import { useElementSize } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { createAvailability, firstBookedAfter, getStay, getStayError, isFreeStart } from './stays';
import classes from './RentalBooking.module.css';

const formatPrice = (amount: number) => `$${amount.toLocaleString('en-US')}`;
const formatDate = (date: string) => dayjs(date).format('ddd, MMM D, YYYY');

export function RentalBooking() {
  const { ref, width } = useElementSize<HTMLDivElement>();
  const [availability] = useState(createAvailability);
  const [view, setView] = useState(availability.today);
  const [checkIn, setCheckIn] = useState<string | null>(null);
  const [checkOut, setCheckOut] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [reservation, setReservation] = useState<ReturnType<typeof getStay>>(null);
  const viewportColumns = useMatches({ base: 1, sm: 2 });
  const columns = width >= 680 ? viewportColumns : 1;
  const pickingEnd = checkIn !== null && checkOut === null;
  const validEndDates = useMemo(() => {
    const dates = new Set<string>();
    if (checkIn) {
      for (let days = 1; days <= 21; days += 1) {
        const date = dayjs(checkIn).add(days, 'day').format('YYYY-MM-DD');
        if (!getStayError(availability, checkIn, date)) {
          dates.add(date);
        }
      }
    }
    return dates;
  }, [availability, checkIn]);
  const canEnd = (date: string) => pickingEnd && validEndDates.has(date);
  const preview = hovered && canEnd(hovered) ? hovered : null;
  const visibleEnd = checkOut ?? preview;
  const visibleStay = checkIn && visibleEnd ? getStay(availability, checkIn, visibleEnd) : null;
  const savedStay = checkIn && checkOut ? getStay(availability, checkIn, checkOut) : null;
  const bookedBoundary = checkIn && pickingEnd ? firstBookedAfter(availability, checkIn) : null;

  const pickDay = (date: string) => {
    if (canEnd(date) && checkIn) {
      setCheckOut(date);
      setHovered(null);
      setMessage(null);
      setReservation(null);
    } else if (isFreeStart(availability, date)) {
      setMessage(
        checkIn && pickingEnd && date > checkIn ? getStayError(availability, checkIn, date) : null
      );
      setCheckIn(date);
      setCheckOut(null);
      setHovered(null);
      setReservation(null);
    }
  };

  const clear = () => {
    setCheckIn(null);
    setCheckOut(null);
    setHovered(null);
    setMessage(null);
    setReservation(null);
  };

  const reserve = () => {
    if (!savedStay) {
      setMessage('Choose check-in and check-out dates to reserve');
      return;
    }
    setReservation(savedStay);
    setMessage(null);
    notifications.show({
      title: 'Reservation requested',
      message: `${formatDate(savedStay.checkIn)} – ${formatDate(savedStay.checkOut)}`,
    });
  };

  return (
    <div ref={ref} className={classes.root}>
      <div className={classes.layout}>
        <section aria-label="Availability calendar" className={classes.calendarPanel}>
          <Calendar
            date={view}
            onDateChange={setView}
            minDate={availability.today}
            maxDate={availability.lastCheckout}
            minLevel="month"
            maxLevel="month"
            numberOfColumns={columns}
            hideOutsideDates
            withCellSpacing={false}
            weekendDays={[]}
            highlightToday={false}
            onMouseLeave={() => setHovered(null)}
            classNames={{ day: classes.day, calendarHeader: classes.calendarHeader }}
            excludeDate={(date) =>
              (!isFreeStart(availability, date) && !canEnd(date) && date !== checkOut) ||
              date > availability.lastCheckout
            }
            getDayAriaLabel={(date) => {
              const label = dayjs(date).format('dddd, MMMM D, YYYY');
              const night = availability.nights[date];
              const price = night && !night.booked ? `, ${formatPrice(night.price)} per night` : '';
              if (date === checkOut) {
                return `${label}, selected check-out${night?.booked ? ', booked night' : price}`;
              }
              if (canEnd(date)) {
                return `${label}${night?.booked ? ', booked night' : price}, available for check-out`;
              }
              if (!night || night.booked) {
                return `${label}, booked or unavailable`;
              }
              if (pickingEnd && date > checkIn!) {
                return `${label}${price}, cannot check out here; select to start a new stay`;
              }
              return `${label}${price}${night.holiday ? ', holiday rate' : ''}`;
            }}
            getDayProps={(date) => {
              const current = dayjs(date);
              const previous = current.subtract(1, 'day');
              const next = current.add(1, 'day');
              const booked = availability.nights[date]?.booked;

              return {
                selected: date === checkIn || date === checkOut,
                inRange: Boolean(checkIn && visibleEnd && date >= checkIn && date <= visibleEnd),
                firstInRange: date === checkIn,
                lastInRange: date === visibleEnd,
                'data-booked': booked ? true : undefined,
                'data-booked-left':
                  booked &&
                  date !== checkOut &&
                  current.day() !== 1 &&
                  previous.isSame(current, 'month') &&
                  availability.nights[previous.format('YYYY-MM-DD')]?.booked &&
                  previous.format('YYYY-MM-DD') !== checkOut
                    ? true
                    : undefined,
                'data-booked-right':
                  booked &&
                  date !== checkOut &&
                  current.day() !== 0 &&
                  next.isSame(current, 'month') &&
                  availability.nights[next.format('YYYY-MM-DD')]?.booked &&
                  next.format('YYYY-MM-DD') !== checkOut
                    ? true
                    : undefined,
                'data-unavailable-checkout':
                  pickingEnd && isFreeStart(availability, date) && date > checkIn! && !canEnd(date)
                    ? true
                    : undefined,
                onClick: () => pickDay(date),
                onMouseEnter: () => setHovered(canEnd(date) ? date : null),
                onFocus: () => setHovered(canEnd(date) ? date : null),
              };
            }}
            renderDay={(date) => (
              <span className={classes.dayContent}>
                <span>{dayjs(date).date()}</span>
                {availability.nights[date] && (
                  <span className={classes.price}>
                    {availability.nights[date].booked
                      ? 'Booked'
                      : formatPrice(availability.nights[date].price)}
                  </span>
                )}
              </span>
            )}
          />
          <Group gap="md" mt="md" className={classes.legend}>
            <Text size="xs">
              <span className={classes.freeSwatch} /> Available night
            </Text>
            <Text size="xs">
              <span className={classes.bookedSwatch} /> Booked night
            </Text>
            <Text size="xs">
              <span className={classes.previewSwatch} /> Stay preview
            </Text>
            <Text size="xs">
              <span className={classes.invalidSwatch} /> Not a valid check-out
            </Text>
          </Group>
          {pickingEnd && (
            <Text size="sm" mt="md">
              Stay at least 2 nights, or 3 if it includes Saturday; up to 21 nights. A booked night
              can be your check-out day, but the stay cannot cross one.
              {bookedBoundary && ` The next booked boundary is ${formatDate(bookedBoundary)}.`}
            </Text>
          )}
          {message && (
            <Text role="alert" size="sm" c="red" mt="md">
              {message}
            </Text>
          )}
        </section>

        <Surface withBorder p="lg" className={classes.summary}>
          <Stack gap="md">
            <Title order={3}>Your stay</Title>
            <div className={classes.summaryRow}>
              <Text size="sm">Check-in</Text>
              <Text size="sm">{checkIn ? formatDate(checkIn) : 'Choose a date'}</Text>
            </div>
            <div className={classes.summaryRow}>
              <Text size="sm">Check-out</Text>
              <Text size="sm">{visibleEnd ? formatDate(visibleEnd) : 'Choose a date'}</Text>
            </div>
            <div className={classes.summaryRow}>
              <Text size="sm">Nights</Text>
              <Text size="sm">{visibleStay?.nights ?? '—'}</Text>
            </div>
            <div className={classes.summaryRow}>
              <Text size="sm">Total</Text>
              <Text size="sm">{visibleStay ? formatPrice(visibleStay.total) : '—'}</Text>
            </div>
            {preview && !checkOut && (
              <Text size="xs">Preview — select the check-out date to confirm</Text>
            )}
            <Group gap="sm" mt="sm" justify="flex-end" className={classes.actions}>
              <Button variant="default" onClick={clear}>
                Clear dates
              </Button>
              <Button onClick={reserve}>Reserve</Button>
            </Group>
            {reservation && (
              <div aria-label="Reservation JSON">
                <Text size="sm" fw={600}>
                  Reservation
                </Text>
                <pre className={classes.json}>{JSON.stringify(reservation, null, 2)}</pre>
              </div>
            )}
          </Stack>
        </Surface>
      </div>
    </div>
  );
}
