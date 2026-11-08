import { IconArrowUpRight, IconPlane, IconTrain } from '@tabler/icons-react';
import { Anchor, Group, Stack, Surface, Text, ThemeIcon, Title } from '@mantine/core';
import { HOTELS, VENUE } from '../../data/content';
import { HotelCard } from '../HotelCard/HotelCard';
import { SectionHead } from '../SectionHead/SectionHead';
import classes from './Venue.module.css';

const DIRECTION_ICONS = [IconPlane, IconTrain];

export function Venue() {
  return (
    <section className={classes.root} id="venue" aria-labelledby="venue-title">
      <div className={classes.inner}>
        <SectionHead
          onBand
          id="venue-title"
          kicker="Venue and travel"
          title="A warehouse on the fjord"
          description={VENUE.description}
        />

        <div className={classes.grid}>
          <Surface withBorder className={classes.card}>
            <Stack gap="md">
              <Title order={3}>Address</Title>
              <address className={classes.address}>
                {VENUE.address.map((line, index) => (
                  <div key={line} className={index === 0 ? classes.addressName : undefined}>
                    {line}
                  </div>
                ))}
              </address>
              <Text size="sm">
                Step-free entrance from the harbour promenade. Bike parking by the door, no car
                parking at the venue.
              </Text>
              <Anchor
                href={VENUE.mapUrl}
                target="_blank"
                rel="noreferrer"
                fw="var(--mantine-font-weight-bold)"
              >
                <Group gap={4} component="span" wrap="nowrap">
                  Open in OpenStreetMap
                  <IconArrowUpRight size={16} stroke={1.8} />
                </Group>
              </Anchor>
            </Stack>
          </Surface>

          <Stack gap="lg">
            {VENUE.directions.map((direction, index) => {
              const Icon = DIRECTION_ICONS[index];
              return (
                <Surface key={direction.from} withBorder className={classes.card}>
                  <Group gap="sm" wrap="nowrap" mb="sm">
                    <ThemeIcon variant="default" size="lg" aria-hidden>
                      <Icon size={18} stroke={1.8} color="var(--mantine-color-anchor)" />
                    </ThemeIcon>
                    <div>
                      <Title order={3} fz="var(--mantine-font-size-lg)" lh={1.3}>
                        {direction.from}
                      </Title>
                      <Text className={classes.duration}>{direction.duration}</Text>
                    </div>
                  </Group>
                  <ol className={classes.steps}>
                    {direction.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </Surface>
              );
            })}
          </Stack>
        </div>

        <div className={classes.hotelsHead}>
          <Title order={3} className={classes.hotelsTitle}>
            Partner hotels
          </Title>
          <Text mt={4}>Book directly with the hotel and use the code for the conference rate.</Text>
        </div>
        <div className={classes.hotels}>
          {HOTELS.map((hotel) => (
            <HotelCard key={hotel.code} hotel={hotel} />
          ))}
        </div>
      </div>
    </section>
  );
}
