import { Children, cloneElement, isValidElement } from 'react';
import { Tabs, Timeline, TimelineItemProps } from '@mantine/core';
import { useLocalStorage } from '@mantine/hooks';
import { ClaudeIcon, CodexIcon, GitHubCopilotIcon, KimiIcon, QwenIcon } from './AgentIcons';
import { AgentPrompts } from './AgentPrompts';
import classes from './AgentsSetup.module.css';
import timelineClasses from './AgentsTimeline.module.css';

const agentIcons = {
  'claude-code': ClaudeIcon,
  codex: CodexIcon,
  'github-copilot': GitHubCopilotIcon,
  'qwen-code': QwenIcon,
  'kimi-code': KimiIcon,
};

interface AgentsSetupTabProps {
  /** Agent key, selects the logo */
  value: keyof typeof agentIcons;

  /** Agent name displayed in the tab */
  label: string;

  /** Setup instructions */
  children: React.ReactNode;
}

export function AgentsSetupTab({ value, children }: AgentsSetupTabProps) {
  const steps = Children.toArray(children).filter(isValidElement<TimelineItemProps>);

  return (
    <Tabs.Panel value={value} className="mantine-focus-auto">
      <Timeline bulletSize={32} lineWidth={1} radius="md" classNames={timelineClasses}>
        {steps.map((step, index) => cloneElement(step, { bullet: index + 1 }))}
        <Timeline.Item bullet={steps.length + 1} title="Start a new project">
          <AgentPrompts />
        </Timeline.Item>
      </Timeline>
    </Tabs.Panel>
  );
}

interface AgentsSetupProps {
  /** `AgentsSetupTab` elements */
  children: React.ReactNode;
}

export function AgentsSetup({ children }: AgentsSetupProps) {
  const tabs = Children.toArray(children).filter(isValidElement<AgentsSetupTabProps>);
  const [selected, setSelected] = useLocalStorage({
    key: 'agents-setup-tab',
    defaultValue: tabs[0]?.props.value,
  });

  const value = tabs.some((tab) => tab.props.value === selected) ? selected : tabs[0]?.props.value;

  return (
    <Tabs
      unstyled
      value={value}
      onChange={(val) => val && setSelected(val as typeof selected)}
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
      {tabs}
    </Tabs>
  );
}
