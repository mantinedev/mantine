'use client';

import Link from 'next/link';
import { IconArrowRight, IconBrandGithub } from '@tabler/icons-react';
import { Button, Container, Text, Title } from '@mantine/core';
import { getInstallCommand, SKILLS, SKILLS_REPOSITORY } from '@/skills-data';
import { InstallCommand } from '../InstallCommand/InstallCommand';
import classes from './HomeHero.module.css';

interface HomeHeroProps {
  /** Number of examples on the site */
  totalExamples: number;
}

export function HomeHero({ totalExamples }: HomeHeroProps) {
  const examplesHref = `/skills/${SKILLS[0].id}`;

  return (
    <section className={classes.root}>
      <div className={classes.pattern} aria-hidden />
      <Container size={1200} className={classes.inner}>
        <Text className={classes.eyebrow}>Mantine skills for AI agents</Text>

        <Title className={classes.title}>Teach your coding agent to build with Mantine</Title>

        <Text className={classes.description}>
          Skills for forms, custom selects, calendars, schedules, data tables and themes. For Claude
          Code, Codex, Cursor and every other agent that supports skills.
        </Text>

        <InstallCommand command={getInstallCommand()} size="lg" className={classes.command} />

        <div className={classes.actions}>
          <Button
            component={Link}
            href={examplesHref}
            size="lg"
            rightSection={<IconArrowRight size={20} />}
            className={classes.action}
          >
            Browse {totalExamples} examples
          </Button>
          <Button
            component="a"
            href={SKILLS_REPOSITORY}
            variant="default"
            size="lg"
            leftSection={<IconBrandGithub size={20} />}
            className={classes.action}
          >
            GitHub
          </Button>
        </div>
      </Container>
    </section>
  );
}
