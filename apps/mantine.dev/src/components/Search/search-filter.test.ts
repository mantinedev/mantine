import { describe, expect, it } from '@jest/globals';
import { searchFilter } from './search-filter';

describe('docs Spotlight search', () => {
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
