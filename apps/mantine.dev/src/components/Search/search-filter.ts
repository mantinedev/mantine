import Fuse from 'fuse.js';
import type { SpotlightActionData, SpotlightFilterFunction } from '@mantine/spotlight';

const RESULT_LIMIT = 7;
const SECTION_LIMIT = 3;

export const searchFilter: SpotlightFilterFunction = (query, actions) => {
  const flatActions = actions.flatMap((item) =>
    'actions' in item ? item.actions.map((action) => ({ ...action, group: item.group })) : [item]
  );
  const matches = query.trim()
    ? new Fuse(flatActions, {
        keys: ['label', 'description', 'keywords'],
        threshold: 0.3,
      })
        .search(query.trim())
        .map(({ item }) => item)
    : flatActions;

  const groups = new Map<string, SpotlightActionData[]>();
  for (const { group = 'Documentation', ...action } of matches) {
    const items = groups.get(group);
    if (items) {
      items.push(action);
    } else {
      groups.set(group, [action]);
    }
  }

  const results: { group: string; items: SpotlightActionData[]; count: number }[] = [];
  for (const [group, items] of groups) {
    results.push({ group, items, count: 0 });
    const perSection = Math.ceil(RESULT_LIMIT / results.length);
    const balancedCount = results.reduce(
      (sum, result) => sum + Math.min(result.items.length, perSection),
      0
    );
    if (balancedCount >= RESULT_LIMIT || results.length === SECTION_LIMIT) {
      break;
    }
  }

  let remaining = Math.min(
    RESULT_LIMIT,
    results.reduce((sum, result) => sum + result.items.length, 0)
  );
  while (remaining > 0) {
    for (const result of results) {
      if (result.count < result.items.length) {
        result.count += 1;
        remaining -= 1;
        if (remaining === 0) {
          break;
        }
      }
    }
  }

  return results.map(({ group, items, count }) => ({ group, actions: items.slice(0, count) }));
};
