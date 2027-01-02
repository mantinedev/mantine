import { IconCalendarDown, IconX } from '@tabler/icons-react';
import { ActionIcon, Button, Group, ScrollArea, Stat, Text, Title, Tooltip } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { formatDay } from '../../data/dates';
import { tripEnd, tripStart } from '../../data/mock';
import { useAtlas } from '../../state/atlas-context';
import { buildIcs, downloadIcs } from '../../utils/ics';
import { ItineraryDayCard } from '../ItineraryDayCard/ItineraryDayCard';
import classes from './ItineraryPanel.module.css';

const TRIP_NAME = 'Lisbon trip';

export function ItineraryPanel({ onClose }: { onClose: () => void }) {
  const { itinerary, moveItem } = useAtlas();
  const total = itinerary.reduce(
    (sum, day) => sum + day.items.reduce((daySum, item) => daySum + (item.cost ?? 0), 0),
    0
  );
  const hasHotel = itinerary.some((day) => day.items.some((item) => item.source?.kind === 'hotel'));
  const eventCount = itinerary.reduce((count, day) => count + day.items.length, 0);

  const exportCalendar = () => {
    downloadIcs('lisbon-trip.ics', buildIcs(TRIP_NAME, itinerary));
    notifications.show({
      title: 'Calendar file downloaded',
      message: `${eventCount} events in lisbon-trip.ics`,
    });
  };

  return (
    <div className={classes.root}>
      <div className={classes.header}>
        <Group justify="space-between" wrap="nowrap" align="flex-start">
          <div className={classes.titleBlock}>
            <Title order={2} className={classes.title}>
              {TRIP_NAME}
            </Title>
            <Text size="sm">
              <span className={classes.nowrap}>{formatDay(tripStart)}</span>
              {' – '}
              <span className={classes.nowrap}>{formatDay(tripEnd)}</span>
              {' · 2 travellers'}
            </Text>
          </div>
          <Tooltip label="Hide itinerary">
            <ActionIcon variant="default" size="lg" onClick={onClose} aria-label="Hide itinerary">
              <IconX size={18} />
            </ActionIcon>
          </Tooltip>
        </Group>

        <Group justify="space-between" align="flex-end" mt="md" wrap="nowrap">
          <Stat
            label="Estimated total"
            value={total}
            prefix="€"
            thousandSeparator=","
            className={classes.stat}
          />
          <Button
            variant="default"
            leftSection={<IconCalendarDown size={18} />}
            onClick={exportCalendar}
            className={classes.export}
          >
            Export .ics
          </Button>
        </Group>
        <Text size="xs" mt={4}>
          {hasHotel
            ? 'Flights, hotel and activities for two'
            : 'Flights and activities for two, hotel not chosen yet'}
        </Text>
      </div>

      <ScrollArea className={classes.scroll} scrollbarSize={6}>
        <div className={classes.days}>
          {itinerary.map((day, index) => (
            <ItineraryDayCard
              key={day.id}
              day={day}
              index={index}
              onMove={(from, to) => moveItem(day.id, from, to)}
            />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
