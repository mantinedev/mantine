import { Title } from '@mantine/core';
import { footnotes } from '../../data/article';
import { Inline } from './Inline';
import classes from './Footnotes.module.css';

/** All notes after the article. Hidden on wide screens, where they sit in the margin, and printed. */
export function Endnotes() {
  return (
    <section className={classes.endnotes} aria-labelledby="notes-title">
      <Title order={2} id="notes-title" className={classes.endnotesTitle}>
        Notes
      </Title>
      <ol className={classes.endnotesList}>
        {Object.entries(footnotes).map(([number, text]) => (
          <li key={number} id={`fn-${number}`} className={classes.endnote}>
            <span className={classes.endnoteNumber}>{number}</span>
            <span>
              <Inline text={text} withNotes={false} />
              {'\u00a0'}
              <a
                href={`#fnref-${number}`}
                className={classes.backLink}
                aria-label={`Back to note ${number} in the text`}
                data-print="hide"
              >
                ↩
              </a>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
