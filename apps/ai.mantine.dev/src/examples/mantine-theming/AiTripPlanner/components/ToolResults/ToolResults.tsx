import { IconBed, IconPlaneDeparture } from '@tabler/icons-react';
import { Group, Stack, Text } from '@mantine/core';
import type { Flight, ToolResult } from '../../data/types';
import { useAtlas } from '../../state/atlas-context';
import { FlightCard } from '../FlightCard/FlightCard';
import { HotelCard } from '../HotelCard/HotelCard';
import classes from './ToolResults.module.css';

function flightLabels(flights: Flight[]) {
  const cheapest = flights.reduce((min, flight) => (flight.price < min.price ? flight : min));
  const best = flights
    .filter((flight) => flight.stops === 0)
    .reduce<Flight | null>(
      (min, flight) => (!min || flight.price < min.price ? flight : min),
      null
    );
  return { cheapestId: cheapest.id, bestId: best?.id };
}

export function ToolResults({ result }: { result: ToolResult }) {
  const { itinerary, addFlight, addHotel } = useAtlas();
  const sources = new Set(
    itinerary.flatMap((day) =>
      day.items.map((item) => (item.source ? `${item.source.kind}:${item.source.id}` : ''))
    )
  );

  if (result.kind === 'flights') {
    const { cheapestId, bestId } = flightLabels(result.items);
    return (
      <section aria-label="Flight options" className={classes.section}>
        <Group gap={6} className={classes.caption}>
          <IconPlaneDeparture size={16} />
          <Text size="xs">{result.items.length} flights found</Text>
        </Group>
        <Stack gap="sm">
          {result.items.map((flight) => (
            <FlightCard
              key={flight.id}
              flight={flight}
              label={
                flight.id === bestId
                  ? 'Best pick'
                  : flight.id === cheapestId
                    ? 'Cheapest'
                    : undefined
              }
              highlighted={flight.id === bestId}
              added={sources.has(`flight:${flight.id}`)}
              onAdd={() => addFlight(flight)}
            />
          ))}
        </Stack>
      </section>
    );
  }

  return (
    <section aria-label="Hotel options" className={classes.section}>
      <Group gap={6} className={classes.caption}>
        <IconBed size={16} />
        <Text size="xs">{result.items.length} hotels found</Text>
      </Group>
      <div className={classes.hotelGrid}>
        {result.items.map((hotel) => (
          <HotelCard
            key={hotel.id}
            hotel={hotel}
            nights={result.nights}
            added={sources.has(`hotel:${hotel.id}`)}
            onAdd={() => addHotel(hotel, result.nights)}
          />
        ))}
      </div>
    </section>
  );
}
