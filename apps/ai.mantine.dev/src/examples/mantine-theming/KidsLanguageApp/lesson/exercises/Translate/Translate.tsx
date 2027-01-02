import { IconVolume } from '@tabler/icons-react';
import { ActionIcon, Stack, Text, Title } from '@mantine/core';
import type { TranslateExercise } from '../../../data/exercises';
import { speak, speechSupported } from '../../audio';
import { OptionCard, type OptionState } from '../../OptionCard/OptionCard';
import classes from './Translate.module.css';

interface TranslateProps {
  exercise: TranslateExercise;
  value: number | null;
  onChange: (value: number) => void;
  checked: boolean;
}

export function Translate({ exercise, value, onChange, checked }: TranslateProps) {
  const correctIndex = exercise.options.indexOf(exercise.answer);
  const toSpanish = exercise.promptLanguage === 'en';

  const stateOf = (index: number): OptionState => {
    if (checked) {
      if (index === correctIndex) {
        return 'correct';
      }
      if (index === value) {
        return 'wrong';
      }
      return 'idle';
    }
    return index === value ? 'selected' : 'idle';
  };

  return (
    <div>
      <Text className={classes.instruction}>
        {toSpanish ? 'How do you say it in Spanish?' : 'What does it mean?'}
      </Text>
      <div className={classes.prompt}>
        {!toSpanish && speechSupported && (
          <ActionIcon
            variant="default"
            aria-label="Listen to the sentence"
            onClick={() => speak(exercise.prompt)}
          >
            <IconVolume size={24} />
          </ActionIcon>
        )}
        <Title order={2} className={classes.sentence} lang={toSpanish ? 'en' : 'es'}>
          {exercise.prompt}
        </Title>
      </div>
      <Stack gap="sm" mt="lg" role="group" aria-label="Answers">
        {exercise.options.map((option, index) => (
          <OptionCard
            key={option}
            number={index + 1}
            state={stateOf(index)}
            disabled={checked}
            onSelect={() => onChange(index)}
          >
            <span lang={toSpanish ? 'es' : 'en'}>{option}</span>
          </OptionCard>
        ))}
      </Stack>
    </div>
  );
}
