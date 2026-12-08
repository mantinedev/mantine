import { IconBook2, IconHeadphones, IconLetterCase, IconMicrophone } from '@tabler/icons-react';
import type { LessonKind } from '../../data/course';

export const KIND_ICONS: Record<LessonKind, typeof IconBook2> = {
  words: IconLetterCase,
  listening: IconHeadphones,
  speaking: IconMicrophone,
  story: IconBook2,
};

export const KIND_COLORS: Record<LessonKind, string> = {
  words: 'brand',
  listening: 'grape',
  speaking: 'teal',
  story: 'pink',
};
