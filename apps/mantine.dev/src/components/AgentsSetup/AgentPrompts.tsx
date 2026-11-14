import { CheckIcon, CopyIcon } from '@phosphor-icons/react';
import { Button, CopyButton, Group } from '@mantine/core';
import { templatePrompts } from './prompts';

export function AgentPrompts() {
  return (
    <Group gap="sm" mt="md" mb="xl">
      {templatePrompts.map((item) => (
        <CopyButton key={item.value} value={item.prompt} timeout={2000}>
          {({ copied, copy }) => (
            <Button
              variant="default"
              onClick={copy}
              leftSection={copied ? <CheckIcon size={18} /> : <CopyIcon size={18} />}
            >
              {copied ? 'Prompt copied' : item.label}
            </Button>
          )}
        </CopyButton>
      ))}
    </Group>
  );
}
