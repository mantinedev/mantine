import { useEffect, useMemo, useRef, useState } from 'react';
import { IconCheck, IconX } from '@tabler/icons-react';
import {
  ActionIcon,
  Button,
  Progress,
  ScrollArea,
  Text,
  ThemeIcon,
  useModal,
  useModalCloseGuard,
} from '@mantine/core';
import { useWindowEvent } from '@mantine/hooks';
import { buildExercises, EXERCISE_COUNT } from '../data/exercises';
import { currentLessonId, useApp } from '../state/app-state';
import { playFeedback } from './audio';
import {
  emptyAnswer,
  evaluate,
  hasAnswer,
  INSTRUCTIONS,
  type AnswerValue,
  type Feedback,
} from './evaluate';
import { ListenType } from './exercises/ListenType/ListenType';
import { OrderWords } from './exercises/OrderWords/OrderWords';
import { PickPicture } from './exercises/PickPicture/PickPicture';
import { Translate } from './exercises/Translate/Translate';
import { Hearts } from './Hearts/Hearts';
import { LeaveConfirm } from './LeaveConfirm/LeaveConfirm';
import { LessonComplete, type LessonSummary } from './LessonComplete/LessonComplete';
import { OutOfHearts } from './OutOfHearts/OutOfHearts';
import classes from './Lesson.module.css';

const MAX_HEARTS = 3;

interface LessonProps {
  lessonId: string;
  onFinish: () => void;
}

type Phase = 'answering' | 'feedback' | 'complete' | 'failed';

export function Lesson({ lessonId, onFinish }: LessonProps) {
  const { state, dispatch } = useApp();
  const exercises = useMemo(() => buildExercises(lessonId), [lessonId]);

  // The current lesson resumes where the child left it
  const [run, setRun] = useState(() => ({
    attempt: 0,
    index:
      currentLessonId(state.stars) === lessonId
        ? Math.min(state.currentLessonProgress, EXERCISE_COUNT - 1)
        : 0,
    hearts: MAX_HEARTS,
    mistakes: 0,
  }));
  const [phase, setPhase] = useState<Phase>('answering');
  const [answer, setAnswer] = useState<AnswerValue>(() => emptyAnswer(exercises[run.index]));
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [summary, setSummary] = useState<LessonSummary | null>(null);
  const startedAt = useRef(0);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const continueRef = useRef<HTMLButtonElement>(null);
  const exercise = exercises[run.index];

  // Check is replaced by Continue: keep the keyboard focus on the panel's button
  useEffect(() => {
    if (phase === 'feedback') {
      continueRef.current?.focus();
    }
  }, [phase]);
  const doneCount = run.index + (phase === 'feedback' ? 1 : 0);

  // Leaving asks first, unless the lesson is over
  const confirmModal = useModal({
    size: 'sm',
    centered: true,
    title: 'Leave the lesson?',
    onClose: () => resolveLeave.current?.(false),
  });
  const resolveLeave = useRef<((leave: boolean) => void) | null>(null);
  const phaseRef = useRef(phase);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const closeLesson = useModalCloseGuard(() => {
    if (phaseRef.current === 'complete' || phaseRef.current === 'failed') {
      return true;
    }
    return new Promise<boolean>((resolve) => {
      resolveLeave.current = (leave) => {
        resolveLeave.current = null;
        if (leave) {
          dispatch({ type: 'save-progress', lessonId, done: doneCount });
        }
        resolve(leave);
      };
      confirmModal.open({
        children: (
          <LeaveConfirm
            done={doneCount}
            onStay={() => {
              resolveLeave.current?.(false);
              confirmModal.close();
            }}
            onLeave={() => {
              resolveLeave.current?.(true);
              confirmModal.close();
            }}
          />
        ),
      });
    });
  });

  const check = () => {
    if (phase !== 'answering' || !hasAnswer(exercise, answer)) {
      return;
    }
    const result = evaluate(exercise, answer);
    setFeedback(result);
    setPhase('feedback');
    if (state.sounds) {
      playFeedback(result.correct ? 'correct' : 'wrong');
    }
    if (!result.correct) {
      setRun((current) => ({
        ...current,
        hearts: current.hearts - 1,
        mistakes: current.mistakes + 1,
      }));
    }
  };

  const finish = () => {
    const stars = Math.max(1, MAX_HEARTS - run.mistakes);
    const minutes = Math.max(1, Math.ceil((Date.now() - startedAt.current) / 60000));
    const xp = 20 + stars * 5;
    const gems = 5;
    setSummary({
      stars,
      xp,
      minutes,
      gems,
      streakBefore: state.streak,
      streakAfter: state.practicedToday ? state.streak : state.streak + 1,
    });
    dispatch({ type: 'complete-lesson', lessonId, stars, xp, minutes, gems });
    setPhase('complete');
    if (state.sounds) {
      playFeedback('complete');
    }
  };

  const next = () => {
    if (run.hearts <= 0) {
      dispatch({ type: 'save-progress', lessonId, done: 0 });
      setPhase('failed');
      return;
    }
    if (run.index + 1 >= exercises.length) {
      finish();
      return;
    }
    const nextIndex = run.index + 1;
    setRun((current) => ({ ...current, index: nextIndex }));
    setAnswer(emptyAnswer(exercises[nextIndex]));
    setFeedback(null);
    setPhase('answering');
  };

  const tryAgain = () => {
    startedAt.current = Date.now();
    setRun((current) => ({
      attempt: current.attempt + 1,
      index: 0,
      hearts: MAX_HEARTS,
      mistakes: 0,
    }));
    setAnswer(emptyAnswer(exercises[0]));
    setFeedback(null);
    setPhase('answering');
  };

  // Keyboard: number keys pick an answer, Enter checks and continues
  useWindowEvent('keydown', (event) => {
    if (resolveLeave.current || event.metaKey || event.ctrlKey || event.altKey) {
      return;
    }
    const target = event.target as HTMLElement;
    const typing = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA';

    if (event.key === 'Enter') {
      event.preventDefault();
      if (phase === 'answering') {
        check();
      } else if (phase === 'feedback') {
        next();
      } else if (phase === 'complete') {
        onFinish();
      } else if (phase === 'failed') {
        tryAgain();
      }
      return;
    }

    if (phase !== 'answering' || typing) {
      return;
    }

    const digit = Number(event.key);
    if (Number.isInteger(digit) && digit >= 1) {
      if (
        (exercise.type === 'pick-picture' || exercise.type === 'translate') &&
        digit <= exercise.options.length
      ) {
        setAnswer(digit - 1);
      }
      if (exercise.type === 'order-words' && digit <= exercise.tiles.length) {
        const placed = answer as number[];
        if (!placed.includes(digit - 1)) {
          setAnswer([...placed, digit - 1]);
        }
      }
    }

    if (event.key === 'Backspace' && exercise.type === 'order-words') {
      setAnswer((answer as number[]).slice(0, -1));
    }
  });

  if (phase === 'complete' && summary) {
    return <LessonComplete summary={summary} onContinue={onFinish} />;
  }

  if (phase === 'failed') {
    return <OutOfHearts onTryAgain={tryAgain} onLeave={onFinish} />;
  }

  const checked = phase === 'feedback';
  const exerciseKey = `${run.attempt}-${run.index}`;

  return (
    <div className={classes.root}>
      <header className={classes.header}>
        <ActionIcon variant="default" aria-label="Close lesson" onClick={closeLesson}>
          <IconX size={24} />
        </ActionIcon>
        <Progress
          className={classes.progress}
          value={(doneCount / EXERCISE_COUNT) * 100}
          size="xl"
          radius="xl"
          aria-label={`${doneCount} of ${EXERCISE_COUNT} exercises done`}
          transitionDuration={300}
        />
        <Hearts value={run.hearts} max={MAX_HEARTS} />
      </header>

      <ScrollArea className={classes.body} type="auto">
        <main className={classes.exercise} aria-live="off">
          <Text className={classes.counter}>
            Exercise {run.index + 1} of {EXERCISE_COUNT}
          </Text>
          {exercise.type === 'pick-picture' && (
            <PickPicture
              key={exerciseKey}
              exercise={exercise}
              value={answer as number | null}
              onChange={setAnswer}
              checked={checked}
            />
          )}
          {exercise.type === 'translate' && (
            <Translate
              key={exerciseKey}
              exercise={exercise}
              value={answer as number | null}
              onChange={setAnswer}
              checked={checked}
            />
          )}
          {exercise.type === 'order-words' && (
            <OrderWords
              key={exerciseKey}
              exercise={exercise}
              value={answer as number[]}
              onChange={setAnswer}
              checked={checked}
              result={feedback ? feedback.correct : null}
            />
          )}
          {exercise.type === 'listen-type' && (
            <ListenType
              key={exerciseKey}
              exercise={exercise}
              value={answer as string}
              onChange={setAnswer}
              checked={checked}
            />
          )}
        </main>
      </ScrollArea>

      <footer
        className={classes.footer}
        data-result={feedback ? (feedback.correct ? 'correct' : 'wrong') : undefined}
      >
        <div className={classes.footerInner}>
          {feedback ? (
            <div className={classes.feedback} role="status">
              <ThemeIcon
                color={feedback.correct ? 'green' : 'red'}
                size={48}
                radius="xl"
                autoContrast
                aria-hidden
              >
                {feedback.correct ? (
                  <IconCheck size={30} stroke={3} />
                ) : (
                  <IconX size={30} stroke={3} />
                )}
              </ThemeIcon>
              <div className={classes.feedbackTexts}>
                <Text className={classes.feedbackTitle}>
                  {feedback.correct
                    ? '¡Muy bien! That’s right.'
                    : run.hearts > 0
                      ? 'Not quite. You lost a heart.'
                      : 'Oh no, that was your last heart.'}
                </Text>
                {!feedback.correct && (
                  <Text className={classes.solution}>
                    Right answer: <span lang="es">{feedback.solution}</span>
                  </Text>
                )}
                {feedback.note && <Text size="sm">{feedback.note}</Text>}
              </div>
            </div>
          ) : (
            <Text size="sm" className={classes.hint}>
              {INSTRUCTIONS[exercise.type]}
              <span className={classes.keys}>
                {exercise.type === 'listen-type'
                  ? ', then press Enter'
                  : ' or use the number keys, then press Enter'}
              </span>
            </Text>
          )}
          {feedback ? (
            <Button
              className={classes.action}
              color={feedback.correct ? 'green' : 'red'}
              onClick={next}
              ref={continueRef}
            >
              Continue
            </Button>
          ) : (
            <Button
              className={classes.action}
              onClick={check}
              disabled={!hasAnswer(exercise, answer)}
            >
              Check
            </Button>
          )}
        </div>
      </footer>
    </div>
  );
}
