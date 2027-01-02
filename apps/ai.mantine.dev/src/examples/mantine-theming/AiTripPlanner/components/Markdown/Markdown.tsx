import { memo } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Anchor, ScrollArea, Typography } from '@mantine/core';
import classes from './Markdown.module.css';

const components: Components = {
  a: ({ href, children }) => (
    <Anchor href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </Anchor>
  ),
  // Wide tables scroll inside the message, never the page.
  table: ({ children }) => (
    <ScrollArea type="auto" scrollbars="x" offsetScrollbars="x" className={classes.tableScroll}>
      <table className={classes.table}>{children}</table>
    </ScrollArea>
  ),
};

export const Markdown = memo(function Markdown({ children }: { children: string }) {
  return (
    <Typography className={classes.root}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {children}
      </ReactMarkdown>
    </Typography>
  );
});
