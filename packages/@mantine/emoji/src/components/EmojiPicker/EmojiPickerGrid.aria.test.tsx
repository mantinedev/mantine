import { render } from '@mantine-tests/core';
import { EmojiPicker } from './EmojiPicker';

jest.mock('@tanstack/react-virtual', () => ({
  useVirtualizer: ({ count, estimateSize }: any) => ({
    getTotalSize: () => count * 36,
    getVirtualItems: () =>
      Array.from({ length: Math.min(2, count) }, (_, i) => ({
        index: i,
        start: i * estimateSize(i),
        size: estimateSize(i),
        key: i,
      })),
    scrollToIndex: () => {},
    measure: () => {},
  }),
}));

const ids = Array.from({ length: 12 }, (_, i) => `e${i}`);

const data = {
  categories: [{ id: 'people', label: 'People', emojis: ids }],
  emojis: Object.fromEntries(ids.map((id) => [id, { id, name: id, keywords: [], emoji: '😀' }])),
};

describe('@mantine/emoji/EmojiPicker grid ARIA metadata', () => {
  it('exposes the total row count and row indices for the virtualized grid', () => {
    const { container } = render(<EmojiPicker data={data} columns={4} />);
    const grid = container.querySelector<HTMLElement>('[role="grid"]')!;
    const rows = grid.querySelectorAll<HTMLElement>('[role="row"]');

    expect(grid).toHaveAttribute('aria-rowcount', '4');
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveAttribute('aria-rowindex', '1');
    expect(rows[1]).toHaveAttribute('aria-rowindex', '2');
  });
});
