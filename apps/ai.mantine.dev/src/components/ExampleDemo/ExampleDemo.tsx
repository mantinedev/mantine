'use client';

import { Suspense, use, useRef } from 'react';
import { ArrowSquareOutIcon, CodeIcon, FileTextIcon } from '@phosphor-icons/react';
import Markdown from 'react-markdown';
import { CodeHighlightFileTree } from '@mantine/code-highlight';
import { ActionIcon, Tabs, Text, Tooltip, Typography } from '@mantine/core';
import { useHotkeys } from '@mantine/hooks';
import { getCodeFileIcon, getCodeFolderIcon } from '@mantinex/dev-icons';
import type { SkillExample, SkillExampleCode } from '@/examples';
import { createFiller } from '@/examples/fill-utils';
import type { SkillData } from '@/skills-data';
import classes from './ExampleDemo.module.css';

interface ExampleDemoProps {
  skill: SkillData;
  example: SkillExample;
}

function isTestFile(file: SkillExampleCode) {
  return /\.test\.tsx?$/.test(file.fileName);
}

const codeRequests = new Map<string, Promise<SkillExampleCode[]>>();

function loadFiles(example: SkillExample) {
  let request = codeRequests.get(example.id);

  if (!request) {
    request = example.loadCode().then((module) => {
      const code = module.default as SkillExampleCode[];
      return [...code.filter((file) => !isTestFile(file)), ...code.filter(isTestFile)];
    });
    codeRequests.set(example.id, request);
  }

  return request;
}

function ExampleCode({ example }: { example: SkillExample }) {
  const files = use(loadFiles(example));

  return (
    <CodeHighlightFileTree
      code={files}
      getFileIcon={getCodeFileIcon}
      getFolderIcon={getCodeFolderIcon}
      treeWidth={270}
      treeStickyTop="var(--app-shell-header-height)"
    />
  );
}

export function ExampleDemo({ skill, example }: ExampleDemoProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const embedUrl = `/embed/${skill.id}/${example.id}/`;

  useHotkeys([
    [
      'mod+shift+E',
      () => {
        if (wrapperRef.current && example.fill) {
          example.fill(createFiller(wrapperRef.current));
        }
      },
    ],
  ]);

  return (
    <div className={classes.root}>
      <div className={classes.preview}>
        <div className={classes.header}>
          <div>
            <Text className={classes.title}>{example.title}</Text>
            <Text className={classes.description}>Built with the {skill.name} skill</Text>
          </div>

          {example.embedded && (
            <Tooltip label="Open in a new tab">
              <ActionIcon
                component="a"
                href={embedUrl}
                target="_blank"
                variant="default"
                size="lg"
                aria-label="Open in a new tab"
              >
                <ArrowSquareOutIcon size={22} />
              </ActionIcon>
            </Tooltip>
          )}
        </div>

        <div className={classes.inner}>
          <div
            className={classes.wrapper}
            data-full-width={example.fullWidth || example.embedded || undefined}
            data-default-font={skill.id !== 'mantine-theming' || undefined}
            key={example.id}
            ref={wrapperRef}
          >
            {example.embedded ? (
              <iframe src={embedUrl} title={example.title} className={classes.frame} />
            ) : (
              <example.component />
            )}
          </div>
        </div>
      </div>

      <Tabs
        key={example.id}
        defaultValue="prompt"
        variant="pills"
        radius="md"
        keepMounted={false}
        className={classes.details}
        classNames={{ tab: classes.tab }}
      >
        <Tabs.List className={classes.tabsList} aria-label="Example details">
          <Tabs.Tab value="prompt" leftSection={<FileTextIcon size={20} />}>
            Prompt
          </Tabs.Tab>
          <Tabs.Tab value="code" leftSection={<CodeIcon size={20} />}>
            Code
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="prompt">
          <Typography className={classes.prompt}>
            <Markdown>{example.prompt}</Markdown>
          </Typography>
        </Tabs.Panel>

        <Tabs.Panel value="code">
          <Suspense>
            <ExampleCode example={example} />
          </Suspense>
        </Tabs.Panel>
      </Tabs>
    </div>
  );
}
