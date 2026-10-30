import type { Metadata } from 'next';
import { TypographyEditor } from '@/components/TypographyEditor';

export const metadata: Metadata = {
  title: 'Mantine typography editor',
  description:
    'Pick fonts, font sizes, line heights and heading styles for a Mantine theme and preview them on a long article',
};

export default function TypographyPage() {
  return <TypographyEditor />;
}
