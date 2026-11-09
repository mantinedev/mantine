'use client';

import { EXAMPLES } from '@/examples';
import { SKILLS } from '@/skills-data';
import { HomeGetStarted } from './HomeGetStarted/HomeGetStarted';
import { HomeHero } from './HomeHero/HomeHero';
import { HomeProcess } from './HomeProcess/HomeProcess';
import { HomeShowcase } from './HomeShowcase/HomeShowcase';
import { HomeSkills } from './HomeSkills/HomeSkills';

const TOTAL_EXAMPLES = SKILLS.reduce((total, skill) => total + EXAMPLES[skill.id].length, 0);

export function HomePage() {
  return (
    <>
      <HomeHero totalExamples={TOTAL_EXAMPLES} />
      <HomeShowcase />
      <HomeSkills />
      <HomeProcess />
      <HomeGetStarted />
    </>
  );
}
