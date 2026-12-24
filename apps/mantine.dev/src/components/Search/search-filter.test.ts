import { describe, expect, it } from '@jest/globals';
import { searchFilter } from './search-filter';

describe('docs Spotlight search', () => {
  it('ranks exact titles first, then partial titles, then keyword matches', () => {
    const badge = {
      id: 'badge',
      label: 'Badge',
      description: 'Display badge, pill or tag',
      keywords: ['pill'],
    };
    const chip = { id: 'chip', label: 'Chip', keywords: ['pill'] };
    const pill = { id: 'pill', label: 'Pill' };
    const pillsInput = { id: 'pills-input', label: 'PillsInput' };
    const actions = [badge, chip, pillsInput, pill];

    expect(searchFilter('  pILL  ', [{ group: 'core', actions }])).toEqual([
      { group: 'core', actions: [pill, pillsInput, badge, chip] },
    ]);
  });

  it('ranks a group with a partial title match ahead of a description match', () => {
    const guide = { id: 'guide', label: 'Controllers and stores', description: 'Picker examples' };
    const datePicker = { id: 'date-picker', label: 'DatePicker' };

    expect(searchFilter('picker', [guide, { group: 'dates', actions: [datePicker] }])).toEqual([
      { group: 'dates', actions: [datePicker] },
      { group: 'Documentation', actions: [guide] },
    ]);
  });

  it('does not promote a substring inside a package prefix as a page title', () => {
    const sorting = { id: 'sorting', label: 'DataGrid: Sorting' };
    const pill = { id: 'pill', label: 'Pill', keywords: ['tag'] };
    const tagsInput = { id: 'tags-input', label: 'TagsInput' };

    expect(searchFilter('tag', [sorting, pill, tagsInput])).toEqual([
      { group: 'Documentation', actions: [tagsInput, pill, sorting] },
    ]);
  });

  it('recognizes an exact page title after a package prefix', () => {
    const hook = { id: 'hook', label: 'use-pagination' };
    const page = { id: 'page', label: 'DataGrid: Pagination' };

    expect(searchFilter('pagination', [hook, page])).toEqual([
      { group: 'Documentation', actions: [page, hook] },
    ]);
  });

  it.each([
    ['row', 'DataGrid: Row selection', 'Group', 'Browser support'],
    ['ss', 'SSR guide', 'Server rendering', 'CSS modules'],
  ])('prioritizes word starts over embedded letters for "%s"', (query, title, keyword, other) => {
    const wordStart = { id: 'title', label: title };
    const keywordMatch = { id: 'keyword', label: keyword, keywords: [query] };
    const embedded = { id: 'embedded', label: other };

    expect(searchFilter(query, [embedded, wordStart, keywordMatch])).toEqual([
      { group: 'Documentation', actions: [wordStart, keywordMatch, embedded] },
    ]);
  });

  it('keeps a highly ranked title from another section when the first has seven matches', () => {
    const datePicker = { id: 'date', label: 'DatePicker' };
    const emojiPicker = { id: 'emoji', label: 'EmojiPicker' };
    const otherPickers = Array.from({ length: 6 }, (_, index) => ({
      id: `other-${index}`,
      label: `DateTimePicker${index}`,
    }));

    expect(
      searchFilter('picker', [
        { group: 'dates', actions: [datePicker, ...otherPickers] },
        { group: 'emoji', actions: [emojiPicker] },
      ])
    ).toEqual([
      { group: 'dates', actions: [datePicker, ...otherPickers.slice(0, 5)] },
      { group: 'emoji', actions: [emojiPicker] },
    ]);
  });

  it('reserves slots for title matches before filling a section with weaker matches', () => {
    const hook = { id: 'focus', label: 'use-focus-within' };
    const otherHooks = Array.from({ length: 6 }, (_, index) => ({
      id: `hook-${index}`,
      label: `Hook ${index}`,
      description: 'Works with inputs',
    }));
    const guides = ['TypeScript', 'Next.js', 'Vite', 'Jest', 'Vitest'].map((name) => ({
      id: name,
      label: `Usage with ${name}`,
    }));

    expect(
      searchFilter('with', [
        { group: 'hooks', actions: [hook, ...otherHooks] },
        { group: 'guides', actions: guides },
      ])
    ).toEqual([
      { group: 'hooks', actions: [hook, otherHooks[0]] },
      { group: 'guides', actions: guides },
    ]);
  });

  it.each([
    { sizes: [5, 2, 5], expected: [3, 2, 2] },
    { sizes: [5, 3], expected: [4, 3] },
    { sizes: [9], expected: [7] },
    { sizes: [1, 8], expected: [1, 6] },
    { sizes: [7, 4, 3], expected: [7] },
    { sizes: [4, 4, 4], expected: [4, 3] },
    { sizes: [2, 3, 4, 5], expected: [2, 3, 2] },
    { sizes: [1, 1, 1, 1, 1, 1, 1, 1], expected: [1, 1, 1] },
    { sizes: [2, 1], expected: [2, 1] },
  ])('distributes seven slots across matching groups of $sizes', ({ sizes, expected }) => {
    const actions = sizes.flatMap((size, group) =>
      Array.from({ length: size }, (_, index) => ({
        id: `${group}-${index}`,
        label: 'Match',
        group: `Group ${group}`,
      }))
    );
    const groups = expected.map((count, group) => ({
      group: `Group ${group}`,
      actions: Array.from({ length: count }, (_, index) => ({
        id: `${group}-${index}`,
        label: 'Match',
      })),
    }));

    expect(searchFilter('', actions)).toEqual(groups);
    expect(searchFilter('Match', actions)).toEqual(groups);
  });

  it('orders groups by their best match and keeps matches within each group ranked', () => {
    const actions = [
      { id: 'guide', label: 'Number guide' },
      { group: '@mantine/core', id: 'input', label: 'Number Input' },
      { group: '@mantine/core', id: 'number', label: 'Number' },
    ];

    expect(searchFilter('number', actions)).toEqual([
      {
        group: '@mantine/core',
        actions: [
          { id: 'number', label: 'Number' },
          { id: 'input', label: 'Number Input' },
        ],
      },
      { group: 'Documentation', actions: [{ id: 'guide', label: 'Number guide' }] },
    ]);
    expect(searchFilter('xyz', actions)).toEqual([]);
  });
});
