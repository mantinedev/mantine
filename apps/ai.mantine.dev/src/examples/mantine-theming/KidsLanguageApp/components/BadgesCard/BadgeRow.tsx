import { IconLock } from '@tabler/icons-react';
import { Progress, Text, ThemeIcon } from '@mantine/core';
import type { BadgeDef } from '../../data/profile';
import classes from './BadgeRow.module.css';

const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });

function formatShortDate(date: Date) {
  return dateFormat.format(date).replace(' ', ' ');
}

export function BadgeRow({ badge }: { badge: BadgeDef }) {
  const locked = !badge.earnedOn && !badge.progress;

  return (
    <div className={classes.row} data-locked={locked || undefined}>
      <ThemeIcon variant="default" size={52} radius="lg" className={classes.icon} aria-hidden>
        {locked ? <IconLock size={22} /> : <span className="emoji">{badge.emoji}</span>}
      </ThemeIcon>
      <div className={classes.texts}>
        <Text className={classes.title}>{badge.title}</Text>
        {badge.earnedOn && <Text size="sm">Earned on {formatShortDate(badge.earnedOn)}</Text>}
        {badge.progress && (
          <>
            <Text size="sm">
              {badge.progress.value} of {badge.progress.total} {badge.progress.unit} ·{' '}
              {badge.description}
            </Text>
            <Progress
              mt={6}
              size="md"
              radius="xl"
              value={(badge.progress.value / badge.progress.total) * 100}
              aria-label={`${badge.title}: ${badge.progress.value} of ${badge.progress.total} ${badge.progress.unit}`}
            />
          </>
        )}
        {locked && <Text size="sm">{badge.description}</Text>}
      </div>
    </div>
  );
}
