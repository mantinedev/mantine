import { Text, Title, UnstyledButton } from '@mantine/core';
import type { OrderWordsExercise } from '../../../data/exercises';
import classes from './OrderWords.module.css';

interface OrderWordsProps {
  exercise: OrderWordsExercise;
  /** Indexes of the tiles placed in the answer, in order */
  value: number[];
  onChange: (value: number[]) => void;
  checked: boolean;
  result: boolean | null;
}

export function OrderWords({ exercise, value, onChange, checked, result }: OrderWordsProps) {
  return (
    <div>
      <Text className={classes.instruction}>Put the words in order</Text>
      <Title order={2} className={classes.sentence} lang="en">
        {exercise.prompt}
      </Title>

      <div
        className={classes.answer}
        data-result={result === null ? undefined : result ? 'correct' : 'wrong'}
        role="group"
        aria-label="Your sentence"
      >
        {value.length === 0 && <Text className={classes.placeholder}>Tap the words below</Text>}
        {value.map((tileIndex, position) => (
          <UnstyledButton
            key={tileIndex}
            className={classes.tile}
            lang="es"
            disabled={checked}
            aria-label={`Remove ${exercise.tiles[tileIndex]}`}
            onClick={() => onChange(value.filter((_, i) => i !== position))}
          >
            {exercise.tiles[tileIndex]}
          </UnstyledButton>
        ))}
      </div>

      <div className={classes.bank} role="group" aria-label="Words">
        {exercise.tiles.map((tile, index) => {
          const used = value.includes(index);
          return (
            <span key={index} className={classes.slot}>
              <UnstyledButton
                className={classes.tile}
                data-used={used || undefined}
                lang="es"
                disabled={checked || used}
                aria-label={`${index + 1}: ${tile}`}
                onClick={() => onChange([...value, index])}
              >
                <span className={classes.number} aria-hidden>
                  {index + 1}
                </span>
                {tile}
              </UnstyledButton>
            </span>
          );
        })}
      </div>
    </div>
  );
}
