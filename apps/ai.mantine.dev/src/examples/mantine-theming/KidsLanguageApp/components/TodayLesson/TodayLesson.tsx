import { IconPlayerPlayFilled } from '@tabler/icons-react';
import { Badge, Button, Group, Progress, Surface, Text, ThemeIcon, Title } from '@mantine/core';
import { findLesson, LESSON_KIND_LABELS } from '../../data/course';
import { EXERCISE_COUNT } from '../../data/exercises';
import { currentLessonId, useApp } from '../../state/app-state';
import { KIND_COLORS, KIND_ICONS } from '../KindIcon/KindIcon';
import classes from './TodayLesson.module.css';

export function TodayLesson() {
  const { state, openLesson } = useApp();
  const lessonId = currentLessonId(state.stars);

  if (!lessonId) {
    return (
      <Surface withBorder p="lg" className={classes.card}>
        <Title order={2} className={classes.title}>
          You finished the whole course! 🎉
        </Title>
      </Surface>
    );
  }

  const { lesson, unit } = findLesson(lessonId);
  const lessonNumber = unit.lessons.findIndex((l) => l.id === lesson.id) + 1;
  const done = state.currentLessonProgress;
  const KindIcon = KIND_ICONS[lesson.kind];

  return (
    <Surface
      withBorder
      p="lg"
      className={classes.card}
      component="section"
      aria-labelledby="today-title"
    >
      <div className={classes.content}>
        <ThemeIcon variant="default" size={64} radius="lg" aria-hidden className={classes.icon}>
          <KindIcon size={34} color={`var(--mantine-color-${KIND_COLORS[lesson.kind]}-text)`} />
        </ThemeIcon>
        <div className={classes.texts}>
          <Text className={classes.eyebrow}>
            Today's lesson · Unit {unit.number}, {unit.title}
          </Text>
          <Title order={2} id="today-title" className={classes.title}>
            {lesson.title}
          </Title>
          <Group gap="xs" mt={6}>
            <Badge variant="default">{LESSON_KIND_LABELS[lesson.kind]}</Badge>
            <Badge variant="default">
              Lesson {lessonNumber} of {unit.lessons.length}
            </Badge>
          </Group>
        </div>
      </div>

      <div className={classes.footer}>
        <div className={classes.progress}>
          <Group justify="space-between" mb={6} wrap="nowrap">
            <Text size="sm" className={classes.progressLabel}>
              {done === 0 ? 'Not started yet' : 'Keep going!'}
            </Text>
            <Text size="sm" className={classes.progressValue}>
              {done} of {EXERCISE_COUNT}
            </Text>
          </Group>
          <Progress
            value={(done / EXERCISE_COUNT) * 100}
            size="lg"
            radius="xl"
            aria-label={`${done} of ${EXERCISE_COUNT} exercises done`}
          />
        </div>
        <Button
          size="xl"
          className={classes.start}
          leftSection={<IconPlayerPlayFilled size={22} />}
          onClick={() => openLesson(lesson.id)}
        >
          Start
        </Button>
      </div>
    </Surface>
  );
}
