'use client';

import { NavLink, Stack } from '@mantine/core';
import { Link } from '../../lib/router';
import { NAV_ITEMS } from './navigation';

interface AppNavigationProps {
  pathname: string;
  onNavigate: (href: string) => void;
}

export function AppNavigation({ pathname, onNavigate }: AppNavigationProps) {
  return (
    <Stack component="nav" gap={4} aria-label="Main">
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.href}
          component={Link}
          href={item.href}
          label={item.label}
          variant="rail"
          size="md"
          leftSection={<item.icon size={20} stroke={1.6} />}
          active={pathname === item.href}
          aria-current={pathname === item.href ? 'page' : undefined}
          onClick={(event) => {
            event.preventDefault();
            onNavigate(item.href);
          }}
        />
      ))}
    </Stack>
  );
}
