import { Fragment, type ReactNode } from 'react';
import { FootnoteRef } from './FootnoteRef';
import classes from './Footnotes.module.css';

const TOKEN = /(\*[^*]+\*|\[\^\d+\])/g;
const NOTE = /^\[\^(\d+)\]$/;

/**
 * Renders the inline markup of the article text: `*italic*` and `[^n]` footnote markers.
 * A marker is kept on one line with the word before it, so it never starts a line.
 * Set `withNotes` to false where markers must not be rendered (inside a footnote itself).
 */
export function Inline({ text, withNotes = true }: { text: string; withNotes?: boolean }) {
  const parts = text.split(TOKEN).filter(Boolean);
  const nodes: ReactNode[] = [];

  parts.forEach((part, index) => {
    const note = part.match(NOTE);
    if (note) {
      if (!withNotes) {
        return;
      }
      const marker = <FootnoteRef number={Number(note[1])} />;
      const previous = nodes.pop();
      if (typeof previous === 'string') {
        const split = previous.lastIndexOf(' ') + 1;
        nodes.push(
          previous.slice(0, split),
          <span key={index} className={classes.keep}>
            {previous.slice(split)}
            {marker}
          </span>
        );
      } else {
        nodes.push(
          previous,
          <span key={index} className={classes.keep}>
            {marker}
          </span>
        );
      }
      return;
    }

    if (part.startsWith('*') && part.endsWith('*')) {
      nodes.push(<em key={index}>{part.slice(1, -1)}</em>);
      return;
    }

    nodes.push(part);
  });

  return (
    <>
      {nodes.map((node, index) => (
        <Fragment key={index}>{node}</Fragment>
      ))}
    </>
  );
}
