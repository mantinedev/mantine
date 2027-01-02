import { IconCheck, IconMapPin, IconStarFilled } from '@tabler/icons-react';
import { Button, Card, Group, Image, Text } from '@mantine/core';
import { formatEuro } from '../../data/dates';
import type { Hotel } from '../../data/types';
import classes from './HotelCard.module.css';

interface HotelCardProps {
  hotel: Hotel;
  nights: number;
  added: boolean;
  onAdd: () => void;
}

const numberFormat = new Intl.NumberFormat('en-GB');

export function HotelCard({ hotel, nights, added, onAdd }: HotelCardProps) {
  return (
    <Card className={classes.card} data-added={added || undefined}>
      <Card.Section>
        <Image
          src={hotel.photo}
          alt={`Room at ${hotel.name}`}
          h={140}
          fallbackSrc="https://placehold.co/640x400?text=No+photo"
          loading="lazy"
        />
      </Card.Section>

      <div className={classes.body}>
        <Text className={classes.name} lineClamp={2}>
          {hotel.name}
        </Text>
        <Group gap={4} wrap="nowrap" mt={2}>
          <IconMapPin size={14} className={classes.icon} />
          <Text size="sm" truncate>
            {hotel.neighborhood}
          </Text>
        </Group>
        <Group gap={4} wrap="nowrap" mt={2}>
          <IconStarFilled size={14} className={classes.star} aria-hidden />
          <Text size="sm" className={classes.nowrap}>
            {hotel.rating.toFixed(1)}
          </Text>
          <Text size="xs" className={classes.nowrap}>
            ({numberFormat.format(hotel.reviews)} reviews)
          </Text>
        </Group>

        <div className={classes.priceRow}>
          <Text className={classes.amount}>{formatEuro(hotel.pricePerNight)}</Text>
          <Text size="xs" className={classes.nowrap}>
            per night
          </Text>
        </div>
        <Text size="xs">
          {formatEuro(hotel.pricePerNight * nights)} for {nights}&nbsp;nights
        </Text>
      </div>

      {added ? (
        <Group gap={6} wrap="nowrap" justify="center" className={classes.added}>
          <IconCheck size={16} />
          <Text size="sm">In your trip</Text>
        </Group>
      ) : (
        <Button variant="default" fullWidth onClick={onAdd} aria-label={`Choose ${hotel.name}`}>
          Choose
        </Button>
      )}
    </Card>
  );
}
