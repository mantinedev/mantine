import { CheckIcon, CopyIcon } from '@phosphor-icons/react';
import { Button, CopyButton, Group } from '@mantine/core';
import { MdxLink } from '../MdxProvider/MdxLink/MdxLink';
import { MdxParagraph } from '../MdxProvider/MdxTypography/MdxTypography';
import { templatePrompts } from './prompts';

export function AgentPrompts() {
  return (
    <>
      <MdxParagraph>
        Copy a prompt and paste it into your agent. It clones the{' '}
        <MdxLink href="https://github.com/mantinedev/vite-template">Vite</MdxLink> or{' '}
        <MdxLink href="https://github.com/mantinedev/next-app-template">Next.js</MdxLink> template,
        installs dependencies, runs the tests and starts the dev server.
      </MdxParagraph>
      <Group gap="sm" mt="md">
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
    </>
  );
}
