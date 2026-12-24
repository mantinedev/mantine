import { ArrowUpRightIcon, CheckIcon, CopyIcon, PencilSimpleIcon } from '@phosphor-icons/react';
import { Text, UnstyledButton } from '@mantine/core';
import { CopyLabel } from '@/components/CopyLabel/CopyLabel';
import { useCopyMarkdown } from '@/hooks/use-copy-markdown';
import { DOCS_BASE } from '@/links';
import { Frontmatter } from '@/types';
import classes from './TableOfContents.module.css';

interface TableOfContentsActionsProps {
  meta: Frontmatter;
  variant?: 'toc' | 'footer';
}

export function TableOfContentsActions({ meta, variant = 'toc' }: TableOfContentsActionsProps) {
  const llmUrl = `/llms/${meta.slug.slice(1).replace(/\//g, '-')}.md`;
  const { copy, copied } = useCopyMarkdown(llmUrl);
  const CopyStateIcon = copied ? CheckIcon : CopyIcon;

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
      <UnstyledButton className={classes.action} onClick={copy}>
        <CopyStateIcon className={classes.actionIcon} size={18} />
        <CopyLabel copied={copied}>Copy page markdown</CopyLabel>
      </UnstyledButton>
    </div>
  );
}
