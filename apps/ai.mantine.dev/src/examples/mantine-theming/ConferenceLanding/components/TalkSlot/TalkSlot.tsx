import { IconStar, IconStarFilled } from '@tabler/icons-react';
import { ActionIcon, Avatar, Badge, Surface, Tooltip, UnstyledButton } from '@mantine/core';
import { formatTime } from '../../data/event';
import { ROOM_LABELS, type ScheduledTalk } from '../../data/schedule';
import { SPEAKERS_BY_ID } from '../../data/speakers';
import { TalkBadges } from '../TalkBadges/TalkBadges';
import classes from './TalkSlot.module.css';

interface TalkSlotProps {
  slot: ScheduledTalk;
  saved: boolean;
  highlighted: boolean;
  withRoom?: boolean;
  onToggleSaved: (id: string) => void;
  onOpen: (id: string) => void;
}

export function TalkSlot({
  slot,
  saved,
  highlighted,
  withRoom,
  onToggleSaved,
  onOpen,
}: TalkSlotProps) {
  const speaker = SPEAKERS_BY_ID[slot.id];
  const label = saved
    ? `Remove ${speaker.talk.title} from My schedule`
    : `Save ${speaker.talk.title} to My schedule`;

  return (
    <Surface
      withBorder
      className={classes.root}
      id={`talk-${slot.id}`}
      data-keynote={slot.keynote ? true : undefined}
      data-highlight={highlighted || undefined}
      tabIndex={-1}
    >
      <Tooltip label={saved ? 'Remove from My schedule' : 'Save to My schedule'}>
        <ActionIcon
          className={classes.star}
          size="lg"
          aria-label={label}
          aria-pressed={saved}
          onClick={() => onToggleSaved(slot.id)}
        >
          {saved ? (
            <IconStarFilled size={18} className={classes.starOn} />
          ) : (
            <IconStar size={18} stroke={1.8} />
          )}
        </ActionIcon>
      </Tooltip>

      <div className={classes.meta}>
        {slot.keynote && <Badge>{slot.keynote}</Badge>}
        <span className={classes.time}>
          {formatTime(slot.start)}–{formatTime(slot.end)}
        </span>
        {(withRoom || slot.keynote) && <span>{ROOM_LABELS[slot.room]}</span>}
      </div>

      <UnstyledButton
        className={classes.title}
        onClick={() => onOpen(slot.id)}
        aria-haspopup="dialog"
      >
        {speaker.talk.title}
      </UnstyledButton>

      <div className={classes.speaker}>
        <Avatar src={speaker.photo} name={speaker.name} color="initials" size="md" alt="" />
        <div className={classes.speakerText}>
          <div className={classes.speakerName}>{speaker.name}</div>
          <div>{speaker.company}</div>
        </div>
      </div>

      <div className={classes.badges}>
        <TalkBadges talk={speaker.talk} />
      </div>
    </Surface>
  );
}
