import { IconCheck, IconLock } from '@tabler/icons-react';
import { Badge, Button, Group, Popover, Text, UnstyledButton } from '@mantine/core';
import { LESSON_KIND_LABELS, type Lesson, type Unit } from '../../data/course';
import { EXERCISE_COUNT } from '../../data/exercises';
import { useApp } from '../../state/app-state';
import { KIND_ICONS } from '../KindIcon/KindIcon';
import { Stars } from '../Stars/Stars';
import classes from './LessonNode.module.css';

export type LessonStatus = 'done' | 'current' | 'locked';

interface LessonNodeProps {
  lesson: Lesson;
  unit: Unit;
  number: number;
  status: LessonStatus;
  stars: number;
  unlockedBy: Lesson | null;
  opened: boolean;
  onOpenedChange: (opened: boolean) => void;
}

const STATUS_LABELS: Record<LessonStatus, string> = {
  done: 'done',
  current: 'your next lesson',
  locked: 'locked',
};

export function LessonNode({
  lesson,
  unit,
  number,
  status,
  stars,
  unlockedBy,
  opened,
  onOpenedChange,
}: LessonNodeProps) {
  const { state, openLesson } = useApp();
  const KindIcon = KIND_ICONS[lesson.kind];

  const start = () => {
    // Close the popover first: it would float above the lesson
    onOpenedChange(false);
    openLesson(lesson.id);
  };

  const label = `Lesson ${number} of ${unit.title}: ${lesson.title}, ${STATUS_LABELS[status]}${
    status === 'done' ? `, ${stars} of 3 stars` : ''
  }`;

  return (
    <Popover
      opened={opened}
      onChange={onOpenedChange}
      position="top"
      withArrow
      width={260}
      shadow="lg"
      radius="lg"
    >
      <Popover.Target>
        <div className={classes.wrapper} data-status={status}>
          {status === 'current' && (
            <Badge size="lg" className={classes.tag} aria-hidden>
              Start
            </Badge>
          )}
          <UnstyledButton
            className={classes.node}
            data-status={status}
            aria-label={label}
            aria-expanded={opened}
            onClick={() => onOpenedChange(!opened)}
          >
            {status === 'locked' ? (
              <IconLock size={28} stroke={2.2} aria-hidden />
            ) : status === 'done' ? (
              <IconCheck size={34} stroke={3} aria-hidden />
            ) : (
              <KindIcon size={42} stroke={2.2} aria-hidden />
            )}
          </UnstyledButton>
          {status === 'done' && <Stars value={stars} size={18} className={classes.stars} />}
        </div>
      </Popover.Target>
      <Popover.Dropdown>
        <Text size="sm" className={classes.popoverEyebrow}>
          Unit {unit.number} · Lesson {number} · {LESSON_KIND_LABELS[lesson.kind]}
        </Text>
        <Text className={classes.popoverTitle}>{lesson.title}</Text>

        {status === 'done' && (
          <>
            <Group gap={6} mt={6} wrap="nowrap">
              <Stars value={stars} size={20} />
              <Text size="sm">{stars === 3 ? 'Perfect!' : `${stars} of 3 stars`}</Text>
            </Group>
            <Button fullWidth mt="md" onClick={start}>
              Practice again
            </Button>
          </>
        )}

        {status === 'current' && (
          <>
            <Text size="sm" mt={6}>
              {state.currentLessonProgress > 0
                ? `${state.currentLessonProgress} of ${EXERCISE_COUNT} exercises done`
                : `${EXERCISE_COUNT} exercises, about 5 minutes`}
            </Text>
            <Button fullWidth mt="md" onClick={start}>
              Start lesson
            </Button>
          </>
        )}

        {status === 'locked' && unlockedBy && (
          <Group gap="xs" mt={6} wrap="nowrap" align="flex-start">
            <IconLock size={18} className={classes.lockIcon} aria-hidden />
            <Text size="sm">Finish “{unlockedBy.title}” to unlock this lesson.</Text>
          </Group>
        )}
      </Popover.Dropdown>
    </Popover>
  );
}
