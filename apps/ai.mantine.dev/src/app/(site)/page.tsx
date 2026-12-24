import type { Metadata } from 'next';
import { ExamplesPage } from '@/components/ExamplesPage';
import { SKILLS } from '@/skills-data';

export const metadata: Metadata = {
  title: 'Mantine AI examples',
  description: 'Browse applications built with Mantine skills for AI agents.',
};

export default function ExamplesRoute() {
  return <ExamplesPage skill={SKILLS[0]} />;
}
