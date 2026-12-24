import { useState } from 'react';
import { IconLock } from '@tabler/icons-react';
import { Badge, Group, Progress, Text, ThemeIcon, Title } from '@mantine/core';
import { ALL_LESSONS, COURSE } from '../../data/course';
import { currentLessonId, useApp } from '../../state/app-state';
import { LessonNode, type LessonStatus } from './LessonNode';
import classes from './CoursePath.module.css';

// The path winds left and right in a cycle of 8 positions, see .lessonItem in the CSS module
const WIND_LENGTH = 8;

export function CoursePath() {
  const { state } = useApp();
  const [openedId, setOpenedId] = useState<string | null>(null);
  const current = currentLessonId(state.stars);

  return (
    <div className={classes.root}>
      {COURSE.map((unit) => {
        const doneCount = unit.lessons.filter((l) => state.stars[l.id] !== undefined).length;
        const unitDone = doneCount === unit.lessons.length;
        const unitLocked = doneCount === 0 && !unit.lessons.some((l) => l.id === current);
        return (
          <section key={unit.id} className={classes.unit} aria-labelledby={`${unit.id}-title`}>
            <div className={classes.unitHeader} data-locked={unitLocked || undefined}>
              <ThemeIcon
                variant="default"
                size={52}
                radius="lg"
                aria-hidden
                className={classes.unitIcon}
              >
                <span className="emoji">{unit.emoji}</span>
              </ThemeIcon>
              <div className={classes.unitTexts}>
                <Group gap="xs" wrap="nowrap">
                  <Text className={classes.unitNumber}>Unit {unit.number}</Text>
                  {unitDone && (
                    <Badge size="sm" color="green">
                      Done
                    </Badge>
                  )}
                  {unitLocked && (
                    <Badge size="sm" variant="default" leftSection={<IconLock size={12} />}>
                      Locked
                    </Badge>
                  )}
                </Group>
                <Title order={3} id={`${unit.id}-title`} className={classes.unitTitle}>
                  {unit.title}
                </Title>
                <div className={classes.unitProgress}>
                  <Progress
                    value={(doneCount / unit.lessons.length) * 100}
                    color={unitDone ? 'green' : undefined}
                    size="md"
                    radius="xl"
                    className={classes.unitBar}
                    aria-label={`${unit.title}: ${doneCount} of ${unit.lessons.length} lessons done`}
                  />
                  <Text size="sm" className={classes.unitCount}>
                    {doneCount} of {unit.lessons.length}
                  </Text>
                </div>
              </div>
            </div>

            <ol className={classes.lessons}>
              {unit.lessons.map((lesson, index) => {
                const status: LessonStatus =
                  state.stars[lesson.id] !== undefined
                    ? 'done'
                    : lesson.id === current
                      ? 'current'
                      : 'locked';
                const globalIndex = ALL_LESSONS.findIndex((entry) => entry.lesson.id === lesson.id);
                const wind = globalIndex % WIND_LENGTH;
                const unlockedBy = globalIndex > 0 ? ALL_LESSONS[globalIndex - 1].lesson : null;
                return (
                  <li key={lesson.id} className={classes.lessonItem} data-wind={wind}>
                    <LessonNode
                      lesson={lesson}
                      unit={unit}
                      number={index + 1}
                      status={status}
                      stars={state.stars[lesson.id] ?? 0}
                      unlockedBy={unlockedBy}
                      opened={openedId === lesson.id}
                      onOpenedChange={(opened) => setOpenedId(opened ? lesson.id : null)}
                    />
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
