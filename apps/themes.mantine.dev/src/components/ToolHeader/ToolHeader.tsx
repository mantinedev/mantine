'use client';

import Link from 'next/link';
import { IconPalette, IconColorSwatch, IconTypography } from '@tabler/icons-react';
import cx from 'clsx';
import { ActionIcon, Button, Tooltip } from '@mantine/core';
import { ColorSchemeControl, GithubControl } from '@mantinex/mantine-header';
import { MantineLogo } from '@mantinex/mantine-logo';
import classes from './ToolHeader.module.css';

export type ToolId = 'editor' | 'colors' | 'typography';

const TOOLS: { id: ToolId; href: string; label: string; icon: typeof IconPalette }[] = [
  { id: 'editor', href: '/', label: 'Theme editor', icon: IconPalette },
  { id: 'colors', href: '/colors-generator/', label: 'Colors generator', icon: IconColorSwatch },
  { id: 'typography', href: '/typography/', label: 'Typography', icon: IconTypography },
];

interface ToolHeaderProps {
  current: ToolId;
}

export function ToolHeader({ current }: ToolHeaderProps) {
  const links = TOOLS.filter((tool) => tool.id !== current);

  return (
    <header className={classes.header}>
      <a href="https://mantine.dev" className={cx('mantine-focus-auto', classes.logo)}>
        <MantineLogo size={28} />
      </a>
      <div className={classes.controls}>
        {links.map((tool) => (
          <Button
            key={tool.id}
            component={Link}
            href={tool.href}
            variant="default"
            leftSection={<tool.icon size={18} stroke={1.5} />}
            visibleFrom="sm"
          >
            {tool.label}
          </Button>
        ))}
        {links.map((tool) => (
          <Tooltip key={tool.id} label={tool.label}>
            <ActionIcon
              component={Link}
              href={tool.href}
              variant="default"
              size={34}
              radius="md"
              aria-label={tool.label}
              hiddenFrom="sm"
            >
              <tool.icon size={20} stroke={1.5} />
            </ActionIcon>
          </Tooltip>
        ))}
        <GithubControl link="https://github.com/mantinedev/mantine" />
        <ColorSchemeControl />
      </div>
    </header>
  );
}
