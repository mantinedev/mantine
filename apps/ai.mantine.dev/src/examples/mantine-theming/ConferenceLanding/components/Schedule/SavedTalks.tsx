import { Stack, Text } from '@mantine/core';
import { SCHEDULED_TALKS } from '../../data/schedule';
import { TalkSlot } from '../TalkSlot/TalkSlot';
import type { SlotListProps } from './Timeline';
import classes from './Schedule.module.css';

export function SavedTalks({ saved, highlighted, onToggleSaved, onOpen }: SlotListProps) {
  const talks = SCHEDULED_TALKS.filter((talk) => saved.includes(talk.id));

  if (talks.length === 0) {
    return (
      <Text size="sm" className={classes.list}>
        No talks in My schedule yet. Turn this off and star the talks you want to see.
      </Text>
    );
  }

  return (
    <Stack gap="sm" className={classes.list}>
      {talks.map((talk) => (
        <TalkSlot
          key={talk.id}
          slot={talk}
          withRoom
          saved
          highlighted={highlighted === talk.id}
          onToggleSaved={onToggleSaved}
          onOpen={onOpen}
        />
      ))}
    </Stack>
  );
}
