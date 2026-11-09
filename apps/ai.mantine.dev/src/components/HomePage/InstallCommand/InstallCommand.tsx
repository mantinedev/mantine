'use client';

import { IconCheck, IconCopy } from '@tabler/icons-react';
import cx from 'clsx';
import { ActionIcon, CopyButton, Tooltip } from '@mantine/core';
import classes from './InstallCommand.module.css';

interface InstallCommandProps {
  /** Command displayed and copied to the clipboard */
  command: string;

  /** Larger text and padding, for the hero */
  size?: 'md' | 'lg';

  className?: string;
}

export function InstallCommand({ command, size = 'md', className }: InstallCommandProps) {
  return (
    <div className={cx(classes.root, className)} data-size={size}>
      <span className={classes.prompt} aria-hidden>
        $
      </span>
      <code className={classes.command}>{command}</code>
      <CopyButton value={command}>
        {({ copied, copy }) => (
          <Tooltip label={copied ? 'Copied' : 'Copy command'} withArrow>
            <ActionIcon
              variant="default"
              size={size === 'lg' ? 'lg' : 'md'}
              onClick={copy}
              aria-label="Copy command"
            >
              {copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
            </ActionIcon>
          </Tooltip>
        )}
      </CopyButton>
    </div>
  );
}
