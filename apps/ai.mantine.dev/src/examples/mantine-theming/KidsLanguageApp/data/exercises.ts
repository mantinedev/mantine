import { COURSE, findLesson, type Word } from './course';

export interface PickPictureExercise {
  type: 'pick-picture';
  word: Word;
  options: Word[];
}

export interface TranslateExercise {
  type: 'translate';
  /** Sentence to translate */
  prompt: string;
  promptLanguage: 'es' | 'en';
  options: string[];
  answer: string;
}

export interface OrderWordsExercise {
  type: 'order-words';
  /** English sentence to build in Spanish */
  prompt: string;
  answer: string[];
  /** Word tiles, the answer words and one extra, shuffled */
  tiles: string[];
}

export interface ListenTypeExercise {
  type: 'listen-type';
  word: Word;
}

export type Exercise =
  | PickPictureExercise
  | TranslateExercise
  | OrderWordsExercise
  | ListenTypeExercise;

export const EXERCISE_COUNT = 10;

function seededRandom(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i += 1) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const PATTERN: Exercise['type'][] = [
  'pick-picture',
  'translate',
  'order-words',
  'listen-type',
  'pick-picture',
  'translate',
  'order-words',
  'listen-type',
  'pick-picture',
  'translate',
];

export const sentenceText = (words: string) => `${words}.`;

/** Builds the 10 exercises of a lesson from its unit's words and sentences */
export function buildExercises(lessonId: string): Exercise[] {
  const { unit } = findLesson(lessonId);
  const random = seededRandom(lessonId);
  const words = shuffle(unit.words, random);
  const sentences = shuffle(unit.sentences, random);
  const otherUnit = COURSE[unit.number % COURSE.length];
  let wordIndex = 0;
  let sentenceIndex = 0;
  const nextWord = () => words[wordIndex++ % words.length];
  const nextSentence = () => sentences[sentenceIndex++ % sentences.length];

  return PATTERN.map((type, index) => {
    if (type === 'pick-picture') {
      const word = nextWord();
      const distractors = shuffle(
        unit.words.filter((w) => w.es !== word.es),
        random
      ).slice(0, 3);
      return { type, word, options: shuffle([word, ...distractors], random) };
    }

    if (type === 'translate') {
      const sentence = nextSentence();
      const others = shuffle(
        unit.sentences.filter((s) => s.es !== sentence.es),
        random
      ).slice(0, 2);
      // The last translation goes the other way: from English to Spanish
      const toSpanish = index === PATTERN.length - 1;
      return toSpanish
        ? {
            type,
            prompt: sentence.en,
            promptLanguage: 'en',
            answer: sentenceText(sentence.es),
            options: shuffle([sentence, ...others], random).map((s) => sentenceText(s.es)),
          }
        : {
            type,
            prompt: sentenceText(sentence.es),
            promptLanguage: 'es',
            answer: sentence.en,
            options: shuffle([sentence, ...others], random).map((s) => s.en),
          };
    }

    if (type === 'order-words') {
      const sentence = nextSentence();
      const answer = sentence.es.split(' ');
      const extra = otherUnit.words[index % otherUnit.words.length].es.split(' ').at(-1)!;
      return { type, prompt: sentence.en, answer, tiles: shuffle([...answer, extra], random) };
    }

    return { type: 'listen-type', word: nextWord() };
  });
}

const ARTICLES = /^(el|la|los|las|un|una)\s+/;

function normalize(text: string, keepAccents: boolean) {
  const lower = text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[.,!?¡¿]/g, '');
  return keepAccents ? lower : lower.normalize('NFD').replace(/[̀-ͯ]/g, '');
}

/** Typed answer check: the article is optional, a missing accent is accepted with a hint */
export function checkTypedWord(input: string, word: Word): 'correct' | 'accent' | 'wrong' {
  const withoutArticle = (value: string) => value.replace(ARTICLES, '');
  const typed = withoutArticle(normalize(input, true));
  const expected = withoutArticle(normalize(word.es, true));
  if (typed === expected) {
    return 'correct';
  }
  if (withoutArticle(normalize(input, false)) === withoutArticle(normalize(word.es, false))) {
    return 'accent';
  }
  return 'wrong';
}
