import { IconFlameFilled, IconStarFilled } from '@tabler/icons-react';
import { Button, SimpleGrid, Stat, Surface, Text, Title } from '@mantine/core';
import { PipMark } from '../../components/PipLogo/PipLogo';
import { Confetti } from './Confetti';
import classes from './LessonComplete.module.css';

export interface LessonSummary {
  stars: number;
  xp: number;
  minutes: number;
  gems: number;
  streakBefore: number;
  streakAfter: number;
}

const TITLES = ['', 'Lesson done!', 'Great job!', 'Perfect lesson!'];

export function LessonComplete({
  summary,
  onContinue,
}: {
  summary: LessonSummary;
  onContinue: () => void;
}) {
  const streakUp = summary.streakAfter > summary.streakBefore;

  return (
    <div className={classes.root}>
      <Confetti />
      <div className={classes.content}>
        <PipMark size={104} className={classes.mascot} />
        <Title order={1} className={classes.title}>
          {TITLES[summary.stars]}
        </Title>

        <div
          className={classes.stars}
          role="img"
          aria-label={`You earned ${summary.stars} of 3 stars`}
        >
          {[0, 1, 2].map((index) => (
            <IconStarFilled
              key={index}
              size={index === 1 ? 72 : 56}
              className={classes.star}
              data-earned={index < summary.stars || undefined}
              data-index={index}
              aria-hidden
            />
          ))}
        </div>
        <Text className={classes.starsText}>
          {summary.stars === 3
            ? 'No mistakes, all 3 stars!'
            : `${summary.stars} of 3 stars. Fewer mistakes earn more stars.`}
        </Text>

        <SimpleGrid cols={{ base: 2, xs: 4 }} spacing="sm" className={classes.stats}>
          <Surface withBorder p="sm">
            <Stat label="XP earned" value={summary.xp} prefix="+" />
          </Surface>
          <Surface withBorder p="sm">
            <Stat label="Minutes" value={summary.minutes} />
          </Surface>
          <Surface withBorder p="sm">
            <Stat label="Gems" value={summary.gems} prefix="+" />
          </Surface>
          <Surface withBorder p="sm">
            <Stat label="Day streak" value={summary.streakAfter} />
          </Surface>
        </SimpleGrid>

        {streakUp && (
          <div className={classes.streak} role="status">
            <IconFlameFilled size={40} className={classes.streakFlame} aria-hidden />
            <div>
              <Text className={classes.streakTitle}>{summary.streakAfter}-day streak!</Text>
              <Text size="sm">
                Up from {summary.streakBefore}. Come back tomorrow to make it{' '}
                {summary.streakAfter + 1}.
              </Text>
            </div>
          </div>
        )}

        <Button size="xl" fullWidth mt="xl" onClick={onContinue}>
          Continue
        </Button>
      </div>
    </div>
  );
}
