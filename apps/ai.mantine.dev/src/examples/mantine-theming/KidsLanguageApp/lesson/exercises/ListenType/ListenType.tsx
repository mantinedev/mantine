import { useEffect, useRef } from 'react';
import { IconVolume } from '@tabler/icons-react';
import { Button, Group, Text, TextInput, UnstyledButton } from '@mantine/core';
import type { ListenTypeExercise } from '../../../data/exercises';
import { speak, speechSupported } from '../../audio';
import classes from './ListenType.module.css';

interface ListenTypeProps {
  exercise: ListenTypeExercise;
  value: string;
  onChange: (value: string) => void;
  checked: boolean;
}

export function ListenType({ exercise, value, onChange, checked }: ListenTypeProps) {
  const word = exercise.word.es;
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => speak(word), 300);
    return () => window.clearTimeout(timeout);
  }, [word]);

  return (
    <div>
      <Text className={classes.instruction}>Listen and type the word in Spanish</Text>
      {speechSupported ? (
        <Group gap="md" mt="lg" justify="center" wrap="nowrap">
          <UnstyledButton
            className={classes.play}
            aria-label="Play the word"
            onClick={() => speak(word)}
          >
            <IconVolume size={52} stroke={2} aria-hidden />
          </UnstyledButton>
          <Button variant="default" size="md" onClick={() => speak(word, true)}>
            Slower
          </Button>
        </Group>
      ) : (
        <Text mt="md">
          Your browser can’t read words aloud. The word is a picture:{' '}
          <span className="emoji">{exercise.word.emoji}</span>
        </Text>
      )}
      <TextInput
        mt="xl"
        size="lg"
        label="What did you hear?"
        placeholder="Type in Spanish"
        lang="es"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        ref={inputRef}
        value={value}
        readOnly={checked}
        onChange={(event) => onChange(event.currentTarget.value)}
        classNames={{ label: classes.label }}
      />
    </div>
  );
}
