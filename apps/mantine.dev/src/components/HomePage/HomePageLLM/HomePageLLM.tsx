import Link from 'next/link';
import { ArrowUpRightIcon } from '@phosphor-icons/react';
import { Button, Text } from '@mantine/core';
import {
  ClaudeIcon,
  CodexIcon,
  GitHubCopilotIcon,
  KimiIcon,
  OpenCodeIcon,
  QwenIcon,
} from '@/components/AgentsSetup/AgentIcons';
import { HomePageDescription } from '../shared/HomePageDescription/HomePageDescription';
import { HomePageShowcase } from '../shared/HomePageShowcase/HomePageShowcase';
import { HomePageTitle } from '../shared/HomePageTitle/HomePageTitle';
import classes from './HomePageLLM.module.css';

const AI_EXAMPLES_URL = 'https://ai.mantine.dev';

const rows = [
  [
    'mantine-theming-conference-landing',
    'mantine-data-grid-orders-table',
    'mantine-theming-magazine-article',
    'mantine-schedule-content-calendar',
    'mantine-schedule-shift-rota',
  ],
  [
    'mantine-theming-ai-trip-planner',
    'mantine-theming-roastery-orders',
    'mantine-schedule-clinic-appointments',
    'mantine-data-grid-budget-report',
    'mantine-calendar-night-booking',
  ],
];

const agents = [
  { name: 'Claude Code', icon: ClaudeIcon },
  { name: 'Codex', icon: CodexIcon },
  { name: 'OpenCode', icon: OpenCodeIcon },
  { name: 'GitHub Copilot', icon: GitHubCopilotIcon },
  { name: 'Qwen Code', icon: QwenIcon },
  { name: 'Kimi Code', icon: KimiIcon },
];

export function HomePageLLM() {
  const agentItems = agents.map(({ name, icon: Icon }) => (
    <div key={name} className={classes.agent}>
      <Icon size={22} />
      <span>{name}</span>
    </div>
  ));

  return (
    <HomePageShowcase
      rows={rows}
      animated={false}
      contentPosition="end"
      getImageSrc={(image, colorScheme) => `/assets/ai-examples/${image}-${colorScheme}.webp`}
    >
      <HomePageTitle order={2}>Built for AI coding agents</HomePageTitle>
      <HomePageDescription className={classes.description}>
        Mantine skills teach your agent to build forms, data grids, calendars, schedules and themes
        with Mantine, and the MCP server gives it the current documentation instead of outdated
        training data. Every app in the background was built by an agent with these skills.
      </HomePageDescription>

      <div className={classes.agents}>
        <Text className={classes.agentsLabel}>Works with</Text>
        <div className={classes.agentsList}>{agentItems}</div>
      </div>

      <div className={classes.actions}>
        <Button
          component={Link}
          href="/getting-started/#get-started-with-agents"
          size="lg"
          radius="md"
          className={classes.primaryAction}
        >
          Set up your agent
        </Button>
        <Button
          component="a"
          href={`${AI_EXAMPLES_URL}/`}
          size="lg"
          radius="md"
          variant="default"
          rightSection={<ArrowUpRightIcon size={20} />}
        >
          Browse AI examples
        </Button>
      </div>
    </HomePageShowcase>
  );
}
