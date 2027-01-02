import { useState } from 'react';
import { Anchor, Popover, Text, UnstyledButton } from '@mantine/core';
import { footnotes } from '../../data/article';
import { useSidenotes } from './footnotes-layout';
import { Inline } from './Inline';
import classes from './Footnotes.module.css';

export function FootnoteRef({ number }: { number: number }) {
  const sidenotes = useSidenotes();
  const [opened, setOpened] = useState(false);
  const note = footnotes[number];

  if (sidenotes) {
    // Wide screens: the note sits in the margin, floated next to the line of its marker
    return (
      <>
        <sup className={classes.marker} id={`fnref-${number}`}>
          {number}
        </sup>
        <span className={classes.sidenote} id={`sn-${number}`} role="note">
          <span className={classes.sidenoteNumber}>{number}</span>
          <Inline text={note} withNotes={false} />
        </span>
      </>
    );
  }

  // Smaller screens: the marker opens the note, all notes are also listed after the article
  return (
    <sup className={classes.marker} id={`fnref-${number}`}>
      <Popover
        opened={opened}
        onChange={setOpened}
        width={300}
        position="top"
        withArrow
        shadow="md"
        returnFocus
      >
        <Popover.Target>
          <UnstyledButton
            className={classes.markerButton}
            onClick={() => setOpened((value) => !value)}
            aria-label={`Note ${number}`}
            data-opened={opened || undefined}
          >
            {number}
          </UnstyledButton>
        </Popover.Target>
        <Popover.Dropdown className={classes.popover}>
          <Text size="sm" className={classes.popoverText}>
            <span className={classes.sidenoteNumber}>{number}</span>
            <Inline text={note} withNotes={false} />
          </Text>
          <Anchor
            href={`#fn-${number}`}
            size="xs"
            mt="xs"
            display="inline-block"
            onClick={() => setOpened(false)}
          >
            All notes
          </Anchor>
        </Popover.Dropdown>
      </Popover>
    </sup>
  );
}
