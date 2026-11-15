import { useState } from 'react';
import { ArrowUpRightIcon, CheckIcon, CopyIcon, PencilSimpleIcon } from '@phosphor-icons/react';
import { Text, UnstyledButton } from '@mantine/core';
import { useTimeout } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { DOCS_BASE } from '@/links';
import { Frontmatter } from '@/types';
import classes from './TableOfContents.module.css';

interface TableOfContentsActionsProps {
  meta: Frontmatter;
  variant?: 'toc' | 'footer';
}

export function TableOfContentsActions({ meta, variant = 'toc' }: TableOfContentsActionsProps) {
  const [copied, setCopied] = useState(false);
  const [copying, setCopying] = useState(false);
  const resetCopied = useTimeout(() => setCopied(false), 2000);
  const llmUrl = `/llms/${meta.slug.slice(1).replace(/\//g, '-')}.md`;
  const CopyStateIcon = copied ? CheckIcon : CopyIcon;

  const handleCopy = async () => {
    setCopying(true);

    try {
      const response = await fetch(llmUrl);

      if (!response.ok) {
        throw new Error('Unable to load page markdown');
      }

      const text = await response.text();
      await navigator.clipboard.writeText(text);
      setCopied(true);
      resetCopied.clear();
      resetCopied.start();
    } catch {
      setCopied(false);
      notifications.show({
        title: 'Failed to copy',
        message: 'Unable to copy page markdown. Please try again.',
        color: 'red',
      });
    } finally {
      setCopying(false);
    }
  };

  if (meta.slug === '/404') {
    return null;
  }

  return (
    <div className={classes.actions} data-variant={variant}>
      <Text
        component="a"
        className={classes.action}
        href={meta.docs ? `${DOCS_BASE}/${meta.docs}` : `${DOCS_BASE}${meta.slug}.mdx`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <PencilSimpleIcon className={classes.actionIcon} size={18} />
        <span>Edit this page</span>
      </Text>
      <Text
        component="a"
        className={classes.action}
        href={llmUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        <ArrowUpRightIcon className={classes.actionIcon} size={18} />
        <span>Documentation for LLM</span>
      </Text>
      <UnstyledButton
        className={classes.action}
        onClick={handleCopy}
        disabled={copying}
        aria-label={copied ? 'Page markdown copied' : undefined}
      >
        <CopyStateIcon className={classes.actionIcon} size={18} />
        <span>Copy page markdown</span>
      </UnstyledButton>
    </div>
  );
}
