import { Children, isValidElement } from 'react';
import { Tabs } from '@mantine/core';
import { useLocalStorage } from '@mantine/hooks';
import { ClaudeIcon, CodexIcon, GitHubCopilotIcon, KimiIcon, QwenIcon } from './AgentIcons';
import classes from './AgentsSetup.module.css';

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
  return (
    <Tabs.Panel value={value} className={classes.panel}>
      {children}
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
            <Tabs.Tab key={tab.props.value} value={tab.props.value}>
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
