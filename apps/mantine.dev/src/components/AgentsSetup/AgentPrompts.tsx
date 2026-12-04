import { CheckIcon, CopyIcon } from '@phosphor-icons/react';
import { Button, CopyButton, Group } from '@mantine/core';
import { CopyLabel } from '../CopyLabel/CopyLabel';
import { MdxLink } from '../MdxProvider/MdxLink/MdxLink';
import { MdxParagraph } from '../MdxProvider/MdxTypography/MdxTypography';
import { Framework, frameworkNames, getFrameworkPrompts, templatePrompts } from './prompts';

export function AgentPrompts({ framework }: { framework?: Framework }) {
  const prompts = framework ? getFrameworkPrompts(framework) : templatePrompts;

  return (
    <>
      {framework ? (
        <MdxParagraph>
          Copy a prompt to create a new {frameworkNames[framework]} project or add Mantine to an
          existing one. Paste it into your agent to get started.
        </MdxParagraph>
      ) : (
        <MdxParagraph>
          Copy a prompt to start from the{' '}
          <MdxLink href="https://github.com/mantinedev/vite-template">Vite</MdxLink> or{' '}
          <MdxLink href="https://github.com/mantinedev/next-app-template">Next.js</MdxLink>{' '}
          template, or to add Mantine to your existing project.
        </MdxParagraph>
      )}
      <Group gap="sm" mt="md">
        {prompts.map((item) => (
          <CopyButton key={item.value} value={item.prompt} timeout={2000}>
            {({ copied, copy }) => (
              <Button
                variant="default"
                onClick={copy}
                leftSection={copied ? <CheckIcon size={18} /> : <CopyIcon size={18} />}
              >
                <CopyLabel copied={copied}>{item.label}</CopyLabel>
              </Button>
            )}
          </CopyButton>
        ))}
      </Group>
    </>
  );
}
