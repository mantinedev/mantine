'use client';

import Link from 'next/link';
import {
  IconCheck,
  IconChevronDown,
  IconColorSwatch,
  IconLayoutDashboard,
  IconPalette,
  IconShadow,
  IconShare2,
  IconTypography,
} from '@tabler/icons-react';
import cx from 'clsx';
import { Button, Menu } from '@mantine/core';
import { useClipboard } from '@mantine/hooks';
import { ColorSchemeControl, GithubControl, HeaderControl } from '@mantinex/mantine-header';
import classes from './AppHeader.module.css';

export type ToolId = 'editor' | 'colors' | 'typography' | 'shadows' | 'app-shell';

const TOOLS: { id: ToolId; href: string; label: string; icon: typeof IconPalette }[] = [
  { id: 'editor', href: '/', label: 'Theme editor', icon: IconPalette },
  { id: 'colors', href: '/colors-generator/', label: 'Colors', icon: IconColorSwatch },
  { id: 'typography', href: '/typography/', label: 'Typography', icon: IconTypography },
  { id: 'shadows', href: '/shadows-generator/', label: 'Shadows', icon: IconShadow },
  { id: 'app-shell', href: '/app-shell/', label: 'Layout designer', icon: IconLayoutDashboard },
];

interface AppHeaderContentProps {
  current: ToolId;

  /** Rendered before the tool links, used for the navbar burger on small screens */
  leftSection?: React.ReactNode;

  /** Displays the color scheme toggle, `true` by default */
  withColorSchemeControl?: boolean;
}

export function AppHeaderContent({
  current,
  leftSection,
  withColorSchemeControl = true,
}: AppHeaderContentProps) {
  const active = TOOLS.find((tool) => tool.id === current) ?? TOOLS[0];
  const clipboard = useClipboard();

  return (
    <div className={classes.inner}>
      {leftSection}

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
            size="xs"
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
        <HeaderControl
          tooltip={clipboard.copied ? 'Link copied' : 'Copy link'}
          onClick={() => clipboard.copy(window.location.href)}
        >
          {clipboard.copied ? <IconCheck size={22} /> : <IconShare2 size={22} />}
        </HeaderControl>
        <GithubControl link="https://github.com/mantinedev/mantine" />
        {withColorSchemeControl && <ColorSchemeControl />}
      </div>
    </div>
  );
}

interface AppHeaderProps extends Pick<AppHeaderContentProps, 'withColorSchemeControl'> {
  current: ToolId;
}

export function AppHeader({ current, withColorSchemeControl }: AppHeaderProps) {
  return (
    <header className={classes.header}>
      <AppHeaderContent current={current} withColorSchemeControl={withColorSchemeControl} />
    </header>
  );
}
