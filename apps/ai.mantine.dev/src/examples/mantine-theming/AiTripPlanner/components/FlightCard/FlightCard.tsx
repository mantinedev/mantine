import { IconCheck, IconPlane } from '@tabler/icons-react';
import { Badge, Button, Card, Group, Text } from '@mantine/core';
import { formatDuration, formatEuro, formatTime } from '../../data/dates';
import type { Flight } from '../../data/types';
import classes from './FlightCard.module.css';

interface FlightCardProps {
  flight: Flight;
  label?: string;
  highlighted?: boolean;
  added: boolean;
  onAdd: () => void;
}

export function FlightCard({ flight, label, highlighted, added, onAdd }: FlightCardProps) {
  const stops = flight.stops === 0 ? 'Nonstop' : `${flight.stops} stop, ${flight.stopover}`;

  return (
    <Card className={classes.card} data-added={added || undefined}>
      <div className={classes.layout}>
        <div className={classes.main}>
          <Group gap="xs" wrap="nowrap" className={classes.airlineRow}>
            <Text className={classes.airline} truncate>
              {flight.airline}
            </Text>
            <Text size="xs" className={classes.nowrap}>
              {flight.flightNumber}
            </Text>
            {label && (
              <Badge
                size="sm"
                color={highlighted ? 'coral' : undefined}
                variant={highlighted ? 'filled' : 'default'}
                autoContrast
                className={classes.badge}
              >
                {label}
              </Badge>
            )}
          </Group>

          <div className={classes.route}>
            <div>
              <Text className={classes.time}>{formatTime(flight.departAt)}</Text>
              <Text size="xs">{flight.from}</Text>
            </div>
            <div className={classes.track} aria-hidden>
              <span className={classes.line} />
              <IconPlane size={14} className={classes.plane} />
              <span className={classes.line} />
            </div>
            <div>
              <Text className={classes.time}>{formatTime(flight.arriveAt)}</Text>
              <Text size="xs">{flight.to}</Text>
            </div>
          </div>
          <Text size="xs" mt={4}>
            <span className={classes.nowrap}>
              {formatDuration(flight.departAt, flight.arriveAt)}
            </span>
            {' · '}
            <span className={classes.nowrap}>{stops}</span>
          </Text>
        </div>

        <div className={classes.side}>
          <div className={classes.price}>
            <Text className={classes.amount}>{formatEuro(flight.price)}</Text>
            <Text size="xs">per person</Text>
          </div>
          {added ? (
            <Group gap={6} wrap="nowrap" className={classes.added}>
              <IconCheck size={16} />
              <Text size="sm">In your trip</Text>
            </Group>
          ) : (
            <Button variant="default" onClick={onAdd} className={classes.button}>
              Add to trip
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
