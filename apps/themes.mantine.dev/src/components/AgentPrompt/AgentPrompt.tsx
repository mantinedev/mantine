'use client';

import { IconCheck, IconSparkles } from '@tabler/icons-react';
import { Button, Text } from '@mantine/core';
import { useClipboard } from '@mantine/hooks';
import classes from './AgentPrompt.module.css';

interface AgentPromptProps {
  /** Text displayed above the copy button */
  description: React.ReactNode;

  /** Called on click, the returned prompt is copied to the clipboard */
  getPrompt: () => string;
  disabled?: boolean;
}

export function AgentPrompt({ description, getPrompt, disabled }: AgentPromptProps) {
  const clipboard = useClipboard({ timeout: 2000 });

  return (
    <div className={classes.root}>
      <Text size="sm" className={classes.title}>
        Apply with a coding agent
      </Text>
      <Text size="sm">{description}</Text>
      <Button
        color="monochrome"
        onClick={() => clipboard.copy(getPrompt())}
        disabled={disabled}
        leftSection={clipboard.copied ? <IconCheck size={18} /> : <IconSparkles size={18} />}
      >
        {clipboard.copied ? 'Prompt copied' : 'Copy prompt'}
      </Button>
    </div>
  );
}
