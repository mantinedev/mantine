import { UnstyledButton } from '@mantine/core';
import { useApp } from '../../state/app-state';
import { NAV_ITEMS } from '../nav-items';
import classes from './MobileNav.module.css';

export function MobileNav() {
  const { page, setPage } = useApp();

  return (
    <nav className={classes.nav} aria-label="Main">
      {NAV_ITEMS.map((item) => {
        const active = page === item.id;
        return (
          <UnstyledButton
            key={item.id}
            className={classes.item}
            data-active={active || undefined}
            aria-current={active ? 'page' : undefined}
            onClick={() => setPage(item.id)}
          >
            <span className={classes.icon}>
              <item.icon size={24} stroke={active ? 2.2 : 1.8} aria-hidden />
            </span>
            <span className={classes.label}>{item.label}</span>
          </UnstyledButton>
        );
      })}
    </nav>
  );
}
