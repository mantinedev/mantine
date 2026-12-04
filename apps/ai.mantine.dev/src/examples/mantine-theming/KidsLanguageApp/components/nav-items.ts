import { IconBarbell, IconHome, IconMedal, IconTrophy, IconUser } from '@tabler/icons-react';
import type { PageId } from '../state/app-state';

export const NAV_ITEMS: { id: PageId; label: string; icon: typeof IconHome }[] = [
  { id: 'learn', label: 'Learn', icon: IconHome },
  { id: 'practice', label: 'Practice', icon: IconBarbell },
  { id: 'badges', label: 'Badges', icon: IconMedal },
  { id: 'leaderboard', label: 'Leaderboard', icon: IconTrophy },
  { id: 'profile', label: 'Profile', icon: IconUser },
];
