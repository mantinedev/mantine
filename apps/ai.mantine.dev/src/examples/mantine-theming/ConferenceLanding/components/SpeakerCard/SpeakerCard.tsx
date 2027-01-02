import { Badge, UnstyledButton } from '@mantine/core';
import { SCHEDULED_TALKS_BY_ID } from '../../data/schedule';
import type { Speaker } from '../../data/speakers';
import { SpeakerPhoto } from '../SpeakerPhoto/SpeakerPhoto';
import classes from './SpeakerCard.module.css';

interface SpeakerCardProps {
  speaker: Speaker;
  onOpen: (speaker: Speaker) => void;
}

export function SpeakerCard({ speaker, onOpen }: SpeakerCardProps) {
  const keynote = SCHEDULED_TALKS_BY_ID[speaker.id]?.keynote;

  return (
    <UnstyledButton
      className={classes.root}
      onClick={() => onOpen(speaker)}
      aria-label={`${speaker.name}, ${speaker.talk.title}. Open bio and abstract`}
      aria-haspopup="dialog"
    >
      <span className={classes.paper}>
        <span className={classes.picture}>
          <SpeakerPhoto speaker={speaker} />
          {keynote && (
            <Badge className={classes.badge} color="aqua">
              {keynote}
            </Badge>
          )}
        </span>
        <span className={classes.caption}>
          <span className={classes.name}>{speaker.name}</span>
          <span className={classes.role}>
            {speaker.role}, {speaker.company}
          </span>
          <span className={classes.talk}>{speaker.talk.title}</span>
        </span>
      </span>
    </UnstyledButton>
  );
}
