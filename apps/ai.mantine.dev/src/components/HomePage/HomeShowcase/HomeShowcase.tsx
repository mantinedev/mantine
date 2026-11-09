'use client';

import { useState } from 'react';
import Link from 'next/link';
import { IconArrowUpRight } from '@tabler/icons-react';
import {
  Anchor,
  Container,
  ScrollArea,
  SegmentedControl,
  Select,
  Surface,
  Text,
} from '@mantine/core';
import { EXAMPLES, type SkillExample } from '@/examples';
import type { SkillId } from '@/skills-data';
import { HomeSectionHeader } from '../HomeSectionHeader/HomeSectionHeader';
import classes from './HomeShowcase.module.css';

interface FeaturedExample {
  skill: SkillId;
  label: string;
  example: SkillExample;
}

function getFeaturedExample(skill: SkillId, label: string, exampleId: string): FeaturedExample {
  const example = EXAMPLES[skill].find((item) => item.id === exampleId) ?? EXAMPLES[skill][0];
  return { skill, label, example };
}

const FEATURED: FeaturedExample[] = [
  getFeaturedExample('mantine-data-grid', 'Data grid', 'orders-table'),
  getFeaturedExample('mantine-calendar', 'Calendar', 'rental-booking'),
  getFeaturedExample('mantine-form', 'Form', 'job-application-form'),
  getFeaturedExample('mantine-schedule', 'Schedule', 'meeting-room-booking'),
  getFeaturedExample('mantine-combobox', 'Combobox', 'issue-search-bar'),
  getFeaturedExample('mantine-theming', 'Theming', 'roastery-orders'),
];

const SKILL_OPTIONS = FEATURED.map((item) => ({ value: item.skill, label: item.label }));

type View = 'interface' | 'prompt';

function ExamplePreview({ skill, example }: FeaturedExample) {
  if (example.embedded) {
    return (
      <iframe
        src={`/embed/${skill}/${example.id}/`}
        title={example.title}
        className={classes.frame}
      />
    );
  }

  return (
    <ScrollArea className={classes.viewport} type="auto">
      <div className={classes.demo} data-full-width={example.fullWidth || undefined}>
        <example.component />
      </div>
    </ScrollArea>
  );
}

export function HomeShowcase() {
  const [skill, setSkill] = useState<SkillId>(FEATURED[0].skill);
  const [view, setView] = useState<View>('interface');
  const featured = FEATURED.find((item) => item.skill === skill) ?? FEATURED[0];
  const { example } = featured;

  return (
    <section className={classes.root}>
      <Container size={1200}>
        <HomeSectionHeader
          centered
          title="One prompt in, a working interface out"
          description="Every example was built by an agent from a single prompt with the skill installed. Switch between the interface and the prompt that produced it."
        />

        <div className={classes.controls}>
          <SegmentedControl
            visibleFrom="sm"
            data={SKILL_OPTIONS}
            value={skill}
            onChange={(value) => setSkill(value as SkillId)}
            size="md"
            radius="md"
          />
          <Select
            hiddenFrom="sm"
            data={SKILL_OPTIONS}
            value={skill}
            onChange={(value) => value && setSkill(value as SkillId)}
            allowDeselect={false}
            aria-label="Skill"
            className={classes.select}
          />
        </div>

        <Surface withBorder className={classes.window}>
          <div className={classes.header}>
            <div className={classes.headerText}>
              <Text className={classes.exampleTitle}>{example.title}</Text>
              <Text size="xs">Built with the {skill} skill</Text>
            </div>

            <SegmentedControl
              size="xs"
              data={[
                { value: 'interface', label: 'Interface' },
                { value: 'prompt', label: 'Prompt' },
              ]}
              value={view}
              onChange={(value) => setView(value as View)}
            />

            <Anchor
              component={Link}
              href={`/skills/${skill}/${example.id}`}
              size="sm"
              className={classes.open}
            >
              Code and tests
              <IconArrowUpRight size={14} />
            </Anchor>
          </div>

          <div className={classes.body} key={`${example.id}-${view}`}>
            {view === 'interface' ? (
              <ExamplePreview {...featured} />
            ) : (
              <ScrollArea className={classes.viewport} type="auto">
                <pre className={classes.prompt}>{example.prompt}</pre>
              </ScrollArea>
            )}
          </div>
        </Surface>
      </Container>
    </section>
  );
}
