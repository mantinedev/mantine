'use client';

import Link from 'next/link';
import {
  IconArrowRight,
  IconCalendarMonth,
  IconCalendarWeek,
  IconForms,
  IconPalette,
  IconSelector,
  IconTable,
  type Icon,
} from '@tabler/icons-react';
import { Container, SimpleGrid, Surface, Text, ThemeIcon } from '@mantine/core';
import { EXAMPLES } from '@/examples';
import { OTHER_SKILLS, SKILLS, type SkillId } from '@/skills-data';
import { HomeSectionHeader } from '../HomeSectionHeader/HomeSectionHeader';
import classes from './HomeSkills.module.css';

const SKILL_ICONS: Record<SkillId, Icon> = {
  'mantine-form': IconForms,
  'mantine-combobox': IconSelector,
  'mantine-calendar': IconCalendarMonth,
  'mantine-schedule': IconCalendarWeek,
  'mantine-data-grid': IconTable,
  'mantine-theming': IconPalette,
};

export function HomeSkills() {
  const cards = SKILLS.map((skill) => {
    const SkillIcon = SKILL_ICONS[skill.id];

    return (
      <Surface
        key={skill.id}
        component={Link}
        href={`/skills/${skill.id}`}
        withBorder
        p="lg"
        className={classes.card}
      >
        <ThemeIcon size={44}>
          <SkillIcon size={24} stroke={1.6} />
        </ThemeIcon>
        <Text className={classes.name}>{skill.name}</Text>
        <Text size="sm" className={classes.description}>
          {skill.description}
        </Text>
        <span className={classes.link}>
          {EXAMPLES[skill.id].length} examples
          <IconArrowRight size={16} className={classes.linkIcon} />
        </span>
      </Surface>
    );
  });

  const otherSkills = OTHER_SKILLS.map((skill) => (
    <div key={skill.id} className={classes.otherSkill}>
      <Text className={classes.otherSkillName}>{skill.id}</Text>
      <Text size="sm" className={classes.otherSkillDescription}>
        {skill.description}
      </Text>
    </div>
  ));

  return (
    <section className={classes.root}>
      <Container size={1200}>
        <HomeSectionHeader
          title="A skill for every hard part"
          description="Agents know React. Skills tell them how Mantine expects a custom select to be built, which nights of a stay can be booked and how a data grid talks to the server."
        />

        <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="lg" className={classes.cards}>
          {cards}
        </SimpleGrid>

        <div className={classes.other}>
          <Text className={classes.otherTitle}>More skills in the repository</Text>
          <SimpleGrid cols={{ base: 1, md: 3 }} spacing="xl" verticalSpacing="lg">
            {otherSkills}
          </SimpleGrid>
        </div>
      </Container>
    </section>
  );
}
