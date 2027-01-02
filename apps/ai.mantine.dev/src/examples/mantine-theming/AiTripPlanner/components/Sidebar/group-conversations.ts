import { diffInDays } from '../../data/dates';
import type { Conversation } from '../../data/types';

export interface ConversationGroup {
  label: string;
  items: Conversation[];
}

/** Pinned first, then Today, Yesterday, Previous 7 days and Older, newest first in each. */
export function groupConversations(
  conversations: Conversation[],
  now = new Date()
): ConversationGroup[] {
  const sorted = [...conversations].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  const groups: ConversationGroup[] = [
    { label: 'Pinned', items: [] },
    { label: 'Today', items: [] },
    { label: 'Yesterday', items: [] },
    { label: 'Previous 7 days', items: [] },
    { label: 'Older', items: [] },
  ];

  for (const conversation of sorted) {
    const age = diffInDays(now, conversation.updatedAt);
    const index = conversation.pinned ? 0 : age <= 0 ? 1 : age === 1 ? 2 : age <= 7 ? 3 : 4;
    groups[index].items.push(conversation);
  }

  return groups.filter((group) => group.items.length > 0);
}
