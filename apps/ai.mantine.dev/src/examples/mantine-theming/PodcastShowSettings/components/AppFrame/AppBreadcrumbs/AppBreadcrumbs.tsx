'use client';

import { Anchor, Breadcrumbs, Text } from '@mantine/core';
import { Link, usePathname } from '../../../lib/router';
import { useAppState } from '../../AppState/AppStateProvider';
import { NAV_ITEMS } from '../navigation';
import classes from './AppBreadcrumbs.module.css';

export function AppBreadcrumbs({ onNavigate }: { onNavigate: (href: string) => void }) {
  const pathname = usePathname();
  const { currentShow } = useAppState();
  const page = NAV_ITEMS.find((item) => item.href === pathname);

  return (
    <Breadcrumbs
      className={classes.root}
      classNames={{ breadcrumb: classes.crumb }}
      aria-label="Breadcrumb"
    >
      {page?.scope === 'account' ? (
        <Text size="sm">Account</Text>
      ) : (
        <Anchor
          component={Link}
          href="/dashboard"
          size="sm"
          c="inherit"
          onClick={(event) => {
            event.preventDefault();
            onNavigate('/dashboard');
          }}
        >
          {currentShow.title}
        </Anchor>
      )}
      {page && (
        <Text size="sm" className={classes.current} aria-current="page">
          {page.label}
        </Text>
      )}
    </Breadcrumbs>
  );
}
