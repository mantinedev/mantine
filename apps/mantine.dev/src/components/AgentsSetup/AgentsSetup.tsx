import { Children, cloneElement, isValidElement } from 'react';
import { useRouter } from 'next/router';
import { Tabs, Timeline, TimelineItemProps } from '@mantine/core';
import {
  ClaudeIcon,
  CodexIcon,
  GitHubCopilotIcon,
  KimiIcon,
  OpenCodeIcon,
  QwenIcon,
} from './AgentIcons';
import { AgentPrompts } from './AgentPrompts';
import { Framework } from './prompts';
import classes from './AgentsSetup.module.css';
import timelineClasses from './AgentsTimeline.module.css';

const agentIcons = {
  'claude-code': ClaudeIcon,
  codex: CodexIcon,
  opencode: OpenCodeIcon,
  'github-copilot': GitHubCopilotIcon,
  'qwen-code': QwenIcon,
  'kimi-code': KimiIcon,
};

interface AgentsSetupTabProps {
  /** Framework used by the project prompts */
  framework?: Framework;

  /** Agent key, selects the logo */
  value: keyof typeof agentIcons;

  /** Agent name displayed in the tab */
  label: string;

  /** Setup instructions */
  children: React.ReactNode;
}

export function AgentsSetupTab({ value, children, framework }: AgentsSetupTabProps) {
  const steps = Children.toArray(children).filter(isValidElement<TimelineItemProps>);

  return (
    <Tabs.Panel value={value} className="mantine-focus-auto">
      <Timeline bulletSize={32} lineWidth={1} radius="md" classNames={timelineClasses}>
        {steps.map((step, index) => cloneElement(step, { bullet: index + 1 }))}
        <Timeline.Item
          bullet={steps.length + 1}
          title={framework ? 'Set up your project' : 'Start a new project'}
        >
          <AgentPrompts framework={framework} />
        </Timeline.Item>
      </Timeline>
    </Tabs.Panel>
  );
}

interface AgentsSetupProps {
  /** Framework used by the project prompts */
  framework?: Framework;

  /** `AgentsSetupTab` elements */
  children: React.ReactNode;
}

export function AgentsSetup({ children, framework }: AgentsSetupProps) {
  const router = useRouter();
  const tabs = Children.toArray(children).filter(isValidElement<AgentsSetupTabProps>);
  const selected =
    router.isReady && typeof router.query.agent === 'string' ? router.query.agent : undefined;
  const value = tabs.some((tab) => tab.props.value === selected) ? selected : tabs[0]?.props.value;

  return (
    <Tabs
      unstyled
      value={value}
      onChange={(agent) => {
        if (agent) {
          const url = new URL(router.asPath, window.location.origin);
          url.searchParams.set('agent', agent);
          router.replace(`${url.pathname}${url.search}${url.hash}`, undefined, {
            shallow: true,
            scroll: false,
          });
        }
      }}
      classNames={classes}
    >
      <Tabs.List>
        {tabs.map((tab) => {
          const Icon = agentIcons[tab.props.value];
          return (
            <Tabs.Tab key={tab.props.value} value={tab.props.value} className="mantine-focus-auto">
              <Icon size={36} className={classes.logo} />
              <span className={classes.name}>{tab.props.label}</span>
            </Tabs.Tab>
          );
        })}
      </Tabs.List>
      {tabs.map((tab) => cloneElement(tab, { framework }))}
    </Tabs>
  );
}
