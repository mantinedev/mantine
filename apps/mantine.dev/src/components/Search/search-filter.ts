import Fuse from 'fuse.js';
import type { SpotlightActionData, SpotlightFilterFunction } from '@mantine/spotlight';

const RESULT_LIMIT = 7;
const SECTION_LIMIT = 3;
const TITLE_WORD_START = /^|\b|(?<=[a-z\d])[A-Z]|[A-Z](?=[a-z])/g;

interface SearchGroup {
  group: string;
  items: SpotlightActionData[];
  hasTopTitle: boolean;
  titleCount: number;
  count: number;
}

function getTitleScore({ label = '' }: SpotlightActionData, query: string) {
  const title = label.toLowerCase();
  if (title === query || title.endsWith(`: ${query}`)) {
    return 2;
  }

  for (const { index } of label.matchAll(TITLE_WORD_START)) {
    if (title.startsWith(query, index)) {
      return 1;
    }
  }

  return 0;
}

function hasEnoughResults(groups: SearchGroup[]) {
  const perSection = Math.ceil(RESULT_LIMIT / groups.length);
  const balancedCount = groups.reduce(
    (sum, group) => sum + Math.min(group.items.length, perSection),
    0
  );
  return balancedCount >= RESULT_LIMIT;
}

export const searchFilter: SpotlightFilterFunction = (query, actions) => {
  const normalizedQuery = query.trim().toLowerCase();
  const flatActions = actions.flatMap((item) =>
    'actions' in item ? item.actions.map((action) => ({ ...action, group: item.group })) : [item]
  );
  const matches = normalizedQuery
    ? new Fuse(flatActions, {
        keys: ['label', 'description', 'keywords'],
        threshold: 0.3,
      })
        .search(normalizedQuery)
        .map(({ item }) => ({ item, score: getTitleScore(item, normalizedQuery) }))
        .sort((a, b) => b.score - a.score)
    : flatActions.map((item) => ({ item, score: 0 }));

  const groups = new Map<string, SearchGroup>();
  for (const [index, { item, score }] of matches.entries()) {
    const { group = 'Documentation', ...action } = item;
    let section = groups.get(group);
    if (!section) {
      section = {
        group,
        items: [],
        hasTopTitle: score > 0 && index < RESULT_LIMIT,
        titleCount: 0,
        count: 0,
      };
      groups.set(group, section);
    }
    section.items.push(action);
    if (score > 0) {
      section.titleCount += 1;
    }
  }

  const results: SearchGroup[] = [];
  for (const section of groups.values()) {
    if (
      results.length === SECTION_LIMIT ||
      (!section.hasTopTitle && results.length > 0 && hasEnoughResults(results))
    ) {
      break;
    }
    results.push(section);
  }

  for (let i = 0; i < RESULT_LIMIT; i += 1) {
    const available = results.filter((result) => result.count < result.items.length);
    if (available.length === 0) {
      break;
    }

    const withTitles = available.filter((result) => result.count < result.titleCount);
    const candidates = withTitles.length > 0 ? withTitles : available;
    const next = candidates.reduce((a, b) => (a.count <= b.count ? a : b));
    next.count += 1;
  }

  return results
    .filter(({ count }) => count > 0)
    .map(({ group, items, count }) => ({ group, actions: items.slice(0, count) }));
};
