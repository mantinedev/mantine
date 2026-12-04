import { NavLink, Stack } from '@mantine/core';
import { useApp } from '../../state/app-state';
import { NAV_ITEMS } from '../nav-items';

export function SideNav() {
  const { page, setPage } = useApp();

  return (
    <Stack gap={4} component="nav" aria-label="Main">
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.id}
          component="button"
          size="lg"
          label={item.label}
          leftSection={<item.icon size={24} stroke={1.8} />}
          active={page === item.id}
          aria-current={page === item.id ? 'page' : undefined}
          onClick={() => setPage(item.id)}
        />
      ))}
    </Stack>
  );
}
