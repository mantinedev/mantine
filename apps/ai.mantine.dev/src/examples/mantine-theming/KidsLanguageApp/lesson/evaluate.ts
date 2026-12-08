import { checkTypedWord, sentenceText, type Exercise } from '../data/exercises';

export type AnswerValue = number | null | number[] | string;

export interface Feedback {
  correct: boolean;
  /** The right answer, shown when the answer was wrong */
  solution: string;
  note?: string;
}

export function emptyAnswer(exercise: Exercise): AnswerValue {
  switch (exercise.type) {
    case 'order-words':
      return [];
    case 'listen-type':
      return '';
    default:
      return null;
  }
}

export function hasAnswer(exercise: Exercise, answer: AnswerValue) {
  switch (exercise.type) {
    case 'order-words':
      return (answer as number[]).length > 0;
    case 'listen-type':
      return (answer as string).trim() !== '';
    default:
      return answer !== null;
  }
}

export function evaluate(exercise: Exercise, answer: AnswerValue): Feedback {
  switch (exercise.type) {
    case 'pick-picture': {
      const picked = exercise.options[answer as number];
      return {
        correct: picked.es === exercise.word.es,
        solution: `${exercise.word.es} ${exercise.word.emoji} means “${exercise.word.en}”`,
      };
    }
    case 'translate':
      return {
        correct: exercise.options[answer as number] === exercise.answer,
        solution: exercise.answer,
      };
    case 'order-words': {
      const built = (answer as number[]).map((index) => exercise.tiles[index]);
      return {
        correct: built.join(' ') === exercise.answer.join(' '),
        solution: sentenceText(exercise.answer.join(' ')),
      };
    }
    case 'listen-type': {
      const result = checkTypedWord(answer as string, exercise.word);
      return {
        correct: result !== 'wrong',
        solution: `${exercise.word.es} ${exercise.word.emoji} (${exercise.word.en})`,
        note: result === 'accent' ? `Watch the accent: ${exercise.word.es}` : undefined,
      };
    }
  }
}

export const INSTRUCTIONS: Record<Exercise['type'], string> = {
  'pick-picture': 'Pick a picture',
  translate: 'Pick an answer',
  'order-words': 'Tap the words',
  'listen-type': 'Type the word',
};
