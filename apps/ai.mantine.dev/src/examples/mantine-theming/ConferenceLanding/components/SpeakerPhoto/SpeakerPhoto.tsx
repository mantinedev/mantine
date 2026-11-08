import { useState } from 'react';
import { Image } from '@mantine/core';
import type { Speaker } from '../../data/speakers';
import classes from './SpeakerPhoto.module.css';

export function getInitials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

interface SpeakerPhotoProps {
  speaker: Speaker;
}

export function SpeakerPhoto({ speaker }: SpeakerPhotoProps) {
  const [failed, setFailed] = useState(false);
  const showPhoto = speaker.photo && !failed;

  return (
    <span className={classes.root}>
      {showPhoto ? (
        <Image
          className={classes.image}
          src={speaker.photo}
          alt={`Portrait of ${speaker.name}`}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <span
          className={classes.placeholder}
          role="img"
          aria-label={`${speaker.name}, photo coming soon`}
        >
          <span className={classes.initials}>{getInitials(speaker.name)}</span>
          <span className={classes.note}>Photo coming soon</span>
        </span>
      )}
    </span>
  );
}
