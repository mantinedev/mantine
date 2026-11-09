'use client';

import { Container, Text, ThemeIcon } from '@mantine/core';
import { HomeSectionHeader } from '../HomeSectionHeader/HomeSectionHeader';
import classes from './HomeProcess.module.css';

const STEPS = [
  {
    title: 'Start from the source',
    description:
      'The skill is written from the package source and documentation: the workflow and rules in SKILL.md, the API summary and patterns in references the agent opens when the task needs them.',
  },
  {
    title: 'Write a prompt for a real interface',
    description:
      'Not "build a form", but something a team would ship, with its data, behavior and edge cases: a booking page that rejects double bookings, an orders table filtered on the server.',
  },
  {
    title: 'Run the agent in a clean project',
    description:
      'Only Mantine and the skills are installed, without the Mantine repository at hand, so the result shows what the skill teaches and nothing else.',
  },
  {
    title: 'Review the result',
    description:
      'The interface is checked in the browser in light and dark color schemes and at phone width, the code is reviewed, and the tests the agent wrote have to pass.',
  },
  {
    title: 'Fix the skill, not the example',
    description:
      'Every problem from the review becomes a rule or a pattern in the skill, and the prompt runs again. The example is published when the review comes back clean.',
  },
];

export function HomeProcess() {
  const steps = STEPS.map((step, index) => (
    <li key={step.title} className={classes.step}>
      <ThemeIcon size={44} className={classes.number}>
        {index + 1}
      </ThemeIcon>
      <div>
        <Text component="h3" className={classes.stepTitle}>
          {step.title}
        </Text>
        <Text className={classes.stepDescription}>{step.description}</Text>
      </div>
    </li>
  ));

  return (
    <section className={classes.root}>
      <Container size={1200} className={classes.inner}>
        <div className={classes.intro}>
          <HomeSectionHeader
            title="How the skills were made"
            description="Documentation tells an agent what the API is. It does not tell it which component fits the data or why a table row stays one line high. That comes from building real interfaces with every skill and fixing the skill each time the agent gets something wrong."
          />
          <Text className={classes.loop}>
            Steps 3 to 5 repeat until the agent gets the interface right. Every example on this site
            went through this loop.
          </Text>
        </div>

        <ol className={classes.steps}>{steps}</ol>
      </Container>
    </section>
  );
}
