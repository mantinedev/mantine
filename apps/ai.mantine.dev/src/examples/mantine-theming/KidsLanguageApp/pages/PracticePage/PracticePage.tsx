import { Button, Stack, Surface, Text } from '@mantine/core';
import { Stars } from '../../components/Stars/Stars';
import { ALL_LESSONS } from '../../data/course';
import { useApp } from '../../state/app-state';
import { PageHeader } from '../PageHeader/PageHeader';
import classes from './PracticePage.module.css';

export function PracticePage() {
  const { state, openLesson } = useApp();
  // Done lessons with the fewest stars first
  const review = ALL_LESSONS.filter((entry) => state.stars[entry.lesson.id] !== undefined)
    .sort((a, b) => state.stars[a.lesson.id] - state.stars[b.lesson.id])
    .slice(0, 6);

  return (
    <div className={classes.page}>
      <PageHeader title="Practice" description="Play a lesson again to win more stars." />
      <Stack gap="sm">
        {review.map(({ lesson, unit }) => (
          <Surface key={lesson.id} withBorder p="md" className={classes.row}>
            <div className={classes.texts}>
              <Text className={classes.title}>{lesson.title}</Text>
              <Text size="sm">
                Unit {unit.number}, {unit.title}
              </Text>
              <Stars value={state.stars[lesson.id]} size={18} className={classes.stars} />
            </div>
            <Button
              variant="default"
              size="md"
              onClick={() => openLesson(lesson.id)}
              aria-label={`Practice ${lesson.title}`}
            >
              Practice
            </Button>
          </Surface>
        ))}
      </Stack>
    </div>
  );
}
