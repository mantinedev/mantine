'use client';

import Link from 'next/link';
import {
  IconCheck,
  IconChevronDown,
  IconColorSwatch,
  IconPalette,
  IconShadow,
  IconTypography,
} from '@tabler/icons-react';
import cx from 'clsx';
import { Button, Menu } from '@mantine/core';
import { ColorSchemeControl, GithubControl } from '@mantinex/mantine-header';
import { MantineLogo } from '@mantinex/mantine-logo';
import classes from './AppHeader.module.css';

export type ToolId = 'editor' | 'colors' | 'typography' | 'shadows';

const TOOLS: { id: ToolId; href: string; label: string; icon: typeof IconPalette }[] = [
  { id: 'editor', href: '/', label: 'Theme editor', icon: IconPalette },
  { id: 'colors', href: '/colors-generator/', label: 'Colors', icon: IconColorSwatch },
  { id: 'typography', href: '/typography/', label: 'Typography', icon: IconTypography },
  { id: 'shadows', href: '/shadows-generator/', label: 'Shadows', icon: IconShadow },
];

interface AppHeaderContentProps {
  current: ToolId;

  /** Rendered before the logo, used for the navbar burger on small screens */
  leftSection?: React.ReactNode;
}

export function AppHeaderContent({ current, leftSection }: AppHeaderContentProps) {
  const active = TOOLS.find((tool) => tool.id === current) ?? TOOLS[0];

  return (
    <div className={classes.inner}>
      {leftSection}

      <a
        href="https://mantine.dev"
        className={cx('mantine-focus-auto', classes.logo)}
        aria-label="Mantine"
      >
        <span className={classes.logoFull}>
          <MantineLogo size={28} />
        </span>
        <span className={classes.logoMark}>
          <MantineLogo size={30} type="mark" />
        </span>
      </a>

      <nav className={classes.nav} aria-label="Tools">
        {TOOLS.map((tool) => (
          <Link
            key={tool.id}
            href={tool.href}
            className={cx('mantine-focus-auto', classes.link)}
            data-active={tool.id === current || undefined}
            aria-current={tool.id === current ? 'page' : undefined}
          >
            {tool.label}
          </Link>
        ))}
      </nav>

      <Menu position="bottom-start" width={200} floatingStrategy="fixed">
        <Menu.Target>
          <Button
            variant="default"
            className={classes.menuTarget}
            leftSection={<active.icon size={18} stroke={1.5} />}
            rightSection={<IconChevronDown size={16} stroke={1.5} />}
            aria-label={`${active.label}, switch tool`}
          >
            {active.label}
          </Button>
        </Menu.Target>
        <Menu.Dropdown>
          {TOOLS.map((tool) => (
            <Menu.Item
              key={tool.id}
              component={Link}
              href={tool.href}
              leftSection={<tool.icon size={18} stroke={1.5} />}
              rightSection={tool.id === current ? <IconCheck size={16} stroke={1.5} /> : null}
              aria-current={tool.id === current ? 'page' : undefined}
            >
              {tool.label}
            </Menu.Item>
          ))}
        </Menu.Dropdown>
      </Menu>

      <div className={classes.controls}>
        <GithubControl link="https://github.com/mantinedev/mantine" />
        <ColorSchemeControl />
      </div>
    </div>
  );
}

interface AppHeaderProps {
  current: ToolId;
}

export function AppHeader({ current }: AppHeaderProps) {
  return (
    <header className={classes.header}>
      <AppHeaderContent current={current} />
    </header>
  );
}
