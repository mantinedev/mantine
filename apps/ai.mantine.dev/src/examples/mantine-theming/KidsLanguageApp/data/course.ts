export type LessonKind = 'words' | 'listening' | 'speaking' | 'story';

export interface Lesson {
  id: string;
  title: string;
  kind: LessonKind;
}

export interface Word {
  es: string;
  en: string;
  emoji: string;
}

export interface Sentence {
  es: string;
  en: string;
}

export interface Unit {
  id: string;
  number: number;
  title: string;
  emoji: string;
  lessons: Lesson[];
  words: Word[];
  sentences: Sentence[];
}

export const LESSON_KIND_LABELS: Record<LessonKind, string> = {
  words: 'New words',
  listening: 'Listening',
  speaking: 'Speaking',
  story: 'Story',
};

const unit = (
  number: number,
  title: string,
  emoji: string,
  lessons: [string, LessonKind][],
  words: [string, string, string][],
  sentences: [string, string][]
): Unit => ({
  id: `u${number}`,
  number,
  title,
  emoji,
  lessons: lessons.map(([lessonTitle, kind], index) => ({
    id: `u${number}-l${index + 1}`,
    title: lessonTitle,
    kind,
  })),
  words: words.map(([es, en, wordEmoji]) => ({ es, en, emoji: wordEmoji })),
  sentences: sentences.map(([es, en]) => ({ es, en })),
});

export const COURSE: Unit[] = [
  unit(
    1,
    'Greetings',
    '👋',
    [
      ['¡Hola!', 'words'],
      ['Good morning', 'listening'],
      ["What's your name?", 'speaking'],
      ['How are you?', 'words'],
      ['Pip says hello', 'story'],
    ],
    [
      ['hola', 'hello', '👋'],
      ['buenos días', 'good morning', '🌅'],
      ['buenas noches', 'good night', '🌙'],
      ['gracias', 'thank you', '🙏'],
      ['el amigo', 'the friend', '🤝'],
    ],
    [
      ['Hola me llamo Pip', 'Hello, my name is Pip.'],
      ['Buenos días mamá', 'Good morning, mum.'],
      ['Gracias amigo', 'Thank you, friend.'],
      ['Buenas noches papá', 'Good night, dad.'],
    ]
  ),
  unit(
    2,
    'Family',
    '🏡',
    [
      ['My family', 'words'],
      ['Mum and dad', 'listening'],
      ['Brothers and sisters', 'words'],
      ["Grandma's house", 'story'],
      ['Who is this?', 'speaking'],
      ['Family photo', 'listening'],
    ],
    [
      ['la madre', 'the mother', '👩'],
      ['el padre', 'the father', '👨'],
      ['la abuela', 'the grandma', '👵'],
      ['el bebé', 'the baby', '👶'],
      ['el hermano', 'the brother', '👦'],
    ],
    [
      ['Mi madre es alta', 'My mother is tall.'],
      ['El bebé duerme', 'The baby sleeps.'],
      ['Tengo un hermano', 'I have a brother.'],
      ['Mi abuela cocina', 'My grandma cooks.'],
    ]
  ),
  unit(
    3,
    'Food',
    '🍎',
    [
      ['Fruit', 'words'],
      ["I'm hungry", 'listening'],
      ['Breakfast time', 'words'],
      ['At the market', 'speaking'],
      ['Yummy or yucky?', 'listening'],
      ["Pip's picnic", 'story'],
      ['Set the table', 'words'],
    ],
    [
      ['la leche', 'the milk', '🥛'],
      ['el pan', 'the bread', '🍞'],
      ['la manzana', 'the apple', '🍎'],
      ['el huevo', 'the egg', '🥚'],
      ['el queso', 'the cheese', '🧀'],
      ['el plátano', 'the banana', '🍌'],
    ],
    [
      ['Yo como pan', 'I eat bread.'],
      ['Yo bebo leche', 'I drink milk.'],
      ['Me gusta el queso', 'I like cheese.'],
      ['Quiero una manzana', 'I want an apple.'],
    ]
  ),
  unit(
    4,
    'Animals',
    '🐶',
    [
      ['Pets', 'words'],
      ['On the farm', 'listening'],
      ['In the jungle', 'words'],
      ['Animal sounds', 'speaking'],
      ['Pip at the zoo', 'story'],
      ['Big and small', 'words'],
    ],
    [
      ['el perro', 'the dog', '🐶'],
      ['el gato', 'the cat', '🐱'],
      ['el pájaro', 'the bird', '🐦'],
      ['el caballo', 'the horse', '🐴'],
      ['la vaca', 'the cow', '🐮'],
    ],
    [
      ['El perro es grande', 'The dog is big.'],
      ['El gato duerme', 'The cat sleeps.'],
      ['Me gusta la vaca', 'I like the cow.'],
      ['El pájaro canta', 'The bird sings.'],
    ]
  ),
  unit(
    5,
    'At school',
    '🎒',
    [
      ['My backpack', 'words'],
      ['In the classroom', 'listening'],
      ['Colors', 'words'],
      ['Numbers 1 to 10', 'speaking'],
      ['The new friend', 'story'],
    ],
    [
      ['el libro', 'the book', '📚'],
      ['el lápiz', 'the pencil', '✏️'],
      ['la mochila', 'the backpack', '🎒'],
      ['la maestra', 'the teacher', '👩‍🏫'],
      ['el reloj', 'the clock', '⏰'],
    ],
    [
      ['Tengo un libro', 'I have a book.'],
      ['La maestra es simpática', 'The teacher is nice.'],
      ['Mi lápiz es rojo', 'My pencil is red.'],
      ['Abro la mochila', 'I open the backpack.'],
    ]
  ),
  unit(
    6,
    'Weekend',
    '⚽',
    [
      ['At the park', 'words'],
      ['Sports', 'listening'],
      ['The weather', 'words'],
      ['The beach trip', 'speaking'],
      ['Birthday party', 'story'],
      ['Plans for Sunday', 'listening'],
    ],
    [
      ['la pelota', 'the ball', '⚽'],
      ['la playa', 'the beach', '🏖️'],
      ['el parque', 'the park', '🌳'],
      ['la bicicleta', 'the bike', '🚲'],
      ['el pastel', 'the cake', '🎂'],
    ],
    [
      ['Vamos al parque', 'We go to the park.'],
      ['Me gusta la playa', 'I like the beach.'],
      ['El pastel es rico', 'The cake is tasty.'],
      ['Juego con la pelota', 'I play with the ball.'],
    ]
  ),
];

export const ALL_LESSONS = COURSE.flatMap((u) => u.lessons.map((lesson) => ({ lesson, unit: u })));

export function findLesson(lessonId: string) {
  return ALL_LESSONS.find((entry) => entry.lesson.id === lessonId)!;
}

/** Stars of the lessons done before today's session: units 1 and 2, and two lessons of unit 3 */
export function initialStars(): Record<string, number> {
  const pattern = [3, 2, 3, 3, 1, 2, 3, 2, 3, 3, 2];
  const done = ALL_LESSONS.slice(0, COURSE[0].lessons.length + COURSE[1].lessons.length + 2);
  return Object.fromEntries(
    done.map((entry, index) => [entry.lesson.id, pattern[index % pattern.length]])
  );
}
