import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  ArrowLeftIcon,
  CheckIcon,
  CodeIcon,
  CopyIcon,
  LayoutIcon,
  ListIcon,
} from '@phosphor-icons/react';
import {
  ActionIcon,
  Affix,
  Button,
  CopyButton,
  Divider,
  Drawer,
  Group,
  ScrollArea,
  Text,
  Title,
  UnstyledButton,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { APP_SHELL_EXAMPLES_DATA } from '../../app-shell-examples-data';
import { getAppShellPrompt } from '../../app-shell-prompts';
import type { AppShellExampleId } from '../../examples';
import classes from './ExamplesDrawer.module.css';

interface ExamplesDrawerProps {
  exampleId: AppShellExampleId;
}

export function ExamplesDrawer({ exampleId }: ExamplesDrawerProps) {
  const [opened, { open, close }] = useDisclosure();
  const router = useRouter();
  const currentState = router.query.s === 'code' ? 'code' : 'demo';
  const StateIcon = currentState === 'code' ? LayoutIcon : CodeIcon;

  const examples = APP_SHELL_EXAMPLES_DATA.map((example) => (
    <UnstyledButton
      component={Link}
      href={`/app-shell/${example.id}`}
      key={example.id}
      mod={{ active: exampleId === example.id }}
      className={classes.control}
      onClick={close}
    >
      <Text span className={classes.name}>
        {example.name}
      </Text>
      <Text span className={classes.description}>
        {example.description}
      </Text>
    </UnstyledButton>
  ));

  return (
    <>
      <Affix
        withSafeArea
        zIndex={1000}
        position={{ bottom: 'var(--app-shell-footer-height, 0px)', right: 0 }}
      >
        <Group p={{ base: 'xs', sm: 'xl' }} gap="xs" wrap="nowrap">
          <Button
            component={Link}
            href="/core/app-shell"
            variant="default"
            size="md"
            leftSection={<ArrowLeftIcon className="mantine-rotate-rtl" size={20} />}
            aria-label="Back to documentation"
            title="Back to documentation"
            classNames={{
              root: classes.compactButton,
              label: classes.label,
              section: classes.section,
            }}
            radius="xl"
          >
            Back to documentation
          </Button>

          <Button
            component={Link}
            href={
              currentState === 'code' ? `/app-shell/${exampleId}` : `/app-shell/${exampleId}?s=code`
            }
            variant="default"
            size="md"
            leftSection={<StateIcon size={20} />}
            aria-label={`View ${currentState === 'code' ? 'demo' : 'code'}`}
            title={`View ${currentState === 'code' ? 'demo' : 'code'}`}
            classNames={{
              root: classes.compactButton,
              label: classes.label,
              section: classes.section,
            }}
            radius="xl"
          >
            View {currentState === 'code' ? 'demo' : 'code'}
          </Button>

          <CopyButton key={exampleId} value={getAppShellPrompt(exampleId)}>
            {({ copied, copy }) => (
              <Button
                onClick={copy}
                size="md"
                radius="xl"
                variant="default"
                className={classes.button}
                leftSection={copied ? <CheckIcon size={20} /> : <CopyIcon size={20} />}
              >
                {copied ? 'Prompt copied' : 'Copy prompt'}
              </Button>
            )}
          </CopyButton>

          <ActionIcon
            onClick={open}
            size={42}
            radius="xl"
            color="blue"
            variant="filled"
            aria-label="Other examples"
            title="Other examples"
            className={classes.button}
          >
            <ListIcon size={20} />
          </ActionIcon>
        </Group>
      </Affix>

      <Drawer
        opened={opened}
        onClose={close}
        zIndex={2000}
        position="right"
        withCloseButton={false}
        padding={0}
      >
        <ScrollArea h="100dvh" type="hover" p="md">
          <Title order={3} fz="lg" fw={500} pl="lg" pt="md">
            AppShell component examples
          </Title>

          <Divider my="sm" />

          {examples}
        </ScrollArea>
      </Drawer>
    </>
  );
}
