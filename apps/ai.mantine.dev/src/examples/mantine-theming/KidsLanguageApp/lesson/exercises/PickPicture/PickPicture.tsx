import { IconVolume } from '@tabler/icons-react';
import { ActionIcon, SimpleGrid, Text, Title } from '@mantine/core';
import type { PickPictureExercise } from '../../../data/exercises';
import { speak, speechSupported } from '../../audio';
import { OptionCard, type OptionState } from '../../OptionCard/OptionCard';
import classes from './PickPicture.module.css';

interface PickPictureProps {
  exercise: PickPictureExercise;
  value: number | null;
  onChange: (value: number) => void;
  checked: boolean;
}

export function PickPicture({ exercise, value, onChange, checked }: PickPictureProps) {
  const correctIndex = exercise.options.findIndex((o) => o.es === exercise.word.es);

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
      <Text className={classes.instruction}>Pick the right picture</Text>
      <div className={classes.prompt}>
        {speechSupported && (
          <ActionIcon
            variant="default"
            aria-label={`Listen to ${exercise.word.es}`}
            onClick={() => speak(exercise.word.es)}
          >
            <IconVolume size={24} />
          </ActionIcon>
        )}
        <Title order={2} className={classes.word} lang="es">
          {exercise.word.es}
        </Title>
      </div>
      <SimpleGrid cols={2} spacing="md" mt="lg" role="group" aria-label="Pictures">
        {exercise.options.map((option, index) => (
          <OptionCard
            key={option.es}
            number={index + 1}
            layout="picture"
            state={stateOf(index)}
            disabled={checked}
            onSelect={() => onChange(index)}
            aria-label={`${index + 1}: ${option.en}`}
          >
            <span className="emoji">{option.emoji}</span>
          </OptionCard>
        ))}
      </SimpleGrid>
    </div>
  );
}
