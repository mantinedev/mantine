'use client';

import { useState } from 'react';
import { Anchor, Code, Container, SegmentedControl, Surface, Text } from '@mantine/core';
import { getInstallCommand } from '@/skills-data';
import { HomeSectionHeader } from '../HomeSectionHeader/HomeSectionHeader';
import { InstallCommand } from '../InstallCommand/InstallCommand';
import classes from './HomeGetStarted.module.css';

const MCP_COMMANDS = {
  'claude-code': 'claude mcp add mantine -- npx -y @mantine/mcp-server',
  codex: 'codex mcp add mantine -- npx -y @mantine/mcp-server',
};

type McpClient = keyof typeof MCP_COMMANDS;

const EXAMPLE_PROMPT =
  'Use the mantine-form skill. Build a job application form with four steps: personal details, experience, availability and a review step with an edit link per group.';

interface StepRowProps {
  step: number;
  title: string;
  description: React.ReactNode;
  children: React.ReactNode;
}

function StepRow({ step, title, description, children }: StepRowProps) {
  return (
    <div className={classes.row}>
      <div>
        <Text className={classes.step}>Step {step}</Text>
        <Text component="h3" className={classes.title}>
          {title}
        </Text>
        <Text size="sm" className={classes.description}>
          {description}
        </Text>
      </div>
      <div className={classes.action}>{children}</div>
    </div>
  );
}

export function HomeGetStarted() {
  const [client, setClient] = useState<McpClient>('claude-code');

  return (
    <section className={classes.root}>
      <Container size={1080}>
        <HomeSectionHeader
          centered
          title="Get started"
          description="Run the commands in your project folder. Skills and the MCP server work on their own, install one or both."
        />

        <Surface withBorder className={classes.steps}>
          <StepRow
            step={1}
            title="Install the skills"
            description={
              <>
                Pick the skills and the agents to install them for. Add <Code>-g</Code> to install
                them for all projects.
              </>
            }
          >
            <InstallCommand command={getInstallCommand()} />
          </StepRow>

          <StepRow
            step={2}
            title="Add the MCP server"
            description={
              <>
                Lets the agent look up props, hook signatures and documentation pages on its own.
                Cursor, VS Code and other clients are covered in the{' '}
                <Anchor href="https://mantine.dev/guides/llms/" size="sm">
                  setup guide
                </Anchor>
                .
              </>
            }
          >
            <SegmentedControl
              size="xs"
              data={[
                { value: 'claude-code', label: 'Claude Code' },
                { value: 'codex', label: 'Codex' },
              ]}
              value={client}
              onChange={(value) => setClient(value as McpClient)}
              className={classes.clients}
            />
            <InstallCommand command={MCP_COMMANDS[client]} />
          </StepRow>

          <StepRow
            step={3}
            title="Describe the interface"
            description="Agents load a skill when the task matches it. Describe the data, the behavior and the edge cases, and name the skill to be sure."
          >
            <blockquote className={classes.prompt}>{EXAMPLE_PROMPT}</blockquote>
          </StepRow>
        </Surface>
      </Container>
    </section>
  );
}
