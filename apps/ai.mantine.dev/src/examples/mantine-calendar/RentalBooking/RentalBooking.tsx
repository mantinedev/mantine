import dayjs from 'dayjs';
import { useMemo, useState } from 'react';
import { Button, Code, Divider, Group, Input, Surface, Text } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { generateBookings, generateNights, type Nights } from './data';
import { formatNights, formatPrice, getStaySummary, type Stay, type StaySummary } from './rules';
import { StayCalendar } from './StayCalendar/StayCalendar';
import classes from './RentalBooking.module.css';

interface RentalBookingProps {
  /** Nightly prices and booked nights, generated from today when not set */
  nights?: Nights;
}

const formatDate = (date: string | null) => (date ? dayjs(date).format('ddd, D MMM YYYY') : '–');

export function RentalBooking({ nights: nightsProp }: RentalBookingProps) {
  const generatedNights = useMemo(() => {
    const today = dayjs().format('YYYY-MM-DD');
    return generateNights(today, generateBookings(today));
  }, []);
  const nights = nightsProp ?? generatedNights;
  const [stay, setStay] = useState<Stay>([null, null]);
  const [error, setError] = useState<string | null>(null);
  const [reserved, setReserved] = useState<StaySummary | null>(null);
  const [checkIn, checkOut] = stay;
  const summary = checkIn && checkOut ? getStaySummary(nights, checkIn, checkOut) : null;

  const clear = () => {
    setStay([null, null]);
    setError(null);
  };

  const reserve = () => {
    if (summary === null) {
      setError(checkIn ? 'Select a check-out date' : 'Select check-in and check-out dates');
      return;
    }
    setReserved(summary);
    notifications.show({
      title: 'Stay reserved',
      message: `${dayjs(summary.checkIn).format('D MMM')} – ${dayjs(summary.checkOut).format('D MMM YYYY')} · ${formatNights(summary.nights.length)}`,
    });
  };

  return (
    <div>
      <div className={classes.layout}>
        <StayCalendar
          nights={nights}
          value={stay}
          onChange={setStay}
          error={error}
          onErrorChange={setError}
        />

        <Surface withBorder p="lg" className={classes.summary}>
          <div className={classes.rows}>
            <Group justify="space-between">
              <Text size="sm">Check-in</Text>
              <Text size="sm">{formatDate(checkIn)}</Text>
            </Group>
            <Group justify="space-between">
              <Text size="sm">Check-out</Text>
              <Text size="sm">{formatDate(checkOut)}</Text>
            </Group>
            <Group justify="space-between">
              <Text size="sm">Nights</Text>
              <Text size="sm">{summary ? summary.nights.length : '–'}</Text>
            </Group>
            <Divider />
            <Group justify="space-between">
              <Input.Label labelElement="div">Total</Input.Label>
              <Text c="var(--mantine-color-bright)" aria-label="Total price">
                {summary ? formatPrice(summary.total) : '–'}
              </Text>
            </Group>
          </div>

          <Group justify="flex-end" mt="lg">
            <Button variant="default" onClick={clear}>
              Clear dates
            </Button>
            <Button onClick={reserve}>Reserve</Button>
          </Group>
        </Surface>
      </div>

      {reserved && (
        <Code block mt="xl" aria-label="Reserved stay">
          {JSON.stringify(reserved, null, 2)}
        </Code>
      )}
    </div>
  );
}
