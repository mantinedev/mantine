import {
  IconChartBar,
  IconCreditCard,
  IconLayoutDashboard,
  IconMicrophone,
  IconSettings,
  type Icon,
} from '@tabler/icons-react';

export interface NavItem {
  href: string;
  label: string;
  icon: Icon;
  // Billing belongs to the account, the other pages to the current show
  scope: 'show' | 'account';
}

export const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: IconLayoutDashboard, scope: 'show' },
  { href: '/episodes', label: 'Episodes', icon: IconMicrophone, scope: 'show' },
  { href: '/analytics', label: 'Analytics', icon: IconChartBar, scope: 'show' },
  { href: '/settings', label: 'Show settings', icon: IconSettings, scope: 'show' },
  { href: '/billing', label: 'Billing', icon: IconCreditCard, scope: 'account' },
];
