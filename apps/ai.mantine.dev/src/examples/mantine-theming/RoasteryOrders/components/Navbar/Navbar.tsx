import {
  IconBuildingStore,
  IconFlame,
  IconReceipt,
  IconSeedling,
  IconSettings,
  type Icon,
} from '@tabler/icons-react';
import { AppShell, Badge, Input, NavLink, SegmentedControl, Stack } from '@mantine/core';
import { ROASTERIES } from '../../data/catalog';
import type { RoasteryId } from '../../data/types';
import { useRoastery, useRoasteryActions } from '../../state/RoasteryContext';
import type { PageId } from '../AppLayout/AppLayout';
import classes from './Navbar.module.css';

const LINKS: { id: PageId; label: string; icon: Icon }[] = [
  { id: 'orders', label: 'Orders', icon: IconReceipt },
  { id: 'roast-schedule', label: 'Roast schedule', icon: IconFlame },
  { id: 'cafes', label: 'Cafés', icon: IconBuildingStore },
  { id: 'green-coffee', label: 'Green coffee', icon: IconSeedling },
];

interface NavbarProps {
  page: PageId;
  onPageChange: (page: PageId) => void;
}

export function Navbar({ page, onPageChange }: NavbarProps) {
  const { roastery, data } = useRoastery();
  const { setRoastery } = useRoasteryActions();
  const newOrders = data.orders.filter((order) => order.status === 'new').length;

  return (
    <>
      <AppShell.Section className={classes.roastery}>
        <Input.Label labelElement="div" id="roastery-label" className={classes.roasteryLabel}>
          Roastery
        </Input.Label>
        <SegmentedControl
          fullWidth
          aria-labelledby="roastery-label"
          data={ROASTERIES}
          value={roastery}
          onChange={(value) => setRoastery(value as RoasteryId)}
        />
      </AppShell.Section>

      <AppShell.Section grow className={classes.links}>
        <Stack gap={2}>
          {LINKS.map((link) => (
            <NavLink
              key={link.id}
              component="button"
              label={link.label}
              leftSection={<link.icon size={18} stroke={1.6} />}
              active={page === link.id}
              aria-current={page === link.id ? 'page' : undefined}
              variant="filled"
              className={classes.link}
              onClick={() => onPageChange(link.id)}
              rightSection={
                link.id === 'orders' && newOrders > 0 ? (
                  <Badge
                    size="sm"
                    variant={page === 'orders' ? 'white' : 'default'}
                    aria-label={`${newOrders} new orders`}
                  >
                    {newOrders}
                  </Badge>
                ) : null
              }
            />
          ))}
        </Stack>
      </AppShell.Section>

      <AppShell.Section className={classes.footer}>
        <NavLink
          component="button"
          label="Settings"
          leftSection={<IconSettings size={18} stroke={1.6} />}
          active={page === 'settings'}
          variant="filled"
          className={classes.link}
          onClick={() => onPageChange('settings')}
        />
      </AppShell.Section>
    </>
  );
}
