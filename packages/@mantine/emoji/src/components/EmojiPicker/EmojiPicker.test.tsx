import { act, fireEvent, waitFor } from '@testing-library/react';
import { DirectionProvider, Input, MantineProvider } from '@mantine/core';
import { render, userEvent } from '@mantine-tests/core';
import { EmojiPicker } from './EmojiPicker';

const mockScrollToIndex = jest.fn();
let mockFirstRow = 0;

jest.mock('@tanstack/react-virtual', () => ({
  useVirtualizer: ({ count, estimateSize }: any) => ({
    getTotalSize: () => count * 36,
    getVirtualItems: () =>
      Array.from({ length: count }, (_, i) => ({
        index: i,
        start: i * estimateSize(i),
        size: estimateSize(i),
        key: i,
      })).slice(mockFirstRow),
    scrollToIndex: (...args: any[]) => mockScrollToIndex(...args),
    measure: () => {},
  }),
}));

/**
 * Fixtures are written without type annotations on purpose: `esbuild-jest` runs an extra
 * Babel pass to hoist `jest.mock`, and that pass has no TypeScript preset, so an imported
 * binding referenced from a type annotation fails to transform in any file that calls
 * `jest.mock`. The fixtures are still checked against the component props where they are used.
 */
const testData = {
  categories: [
    { id: 'people', label: 'Smileys & People', emojis: ['grinning', 'thumbsup'] },
    { id: 'nature', label: 'Animals & Nature', emojis: ['dog'] },
  ],
  emojis: {
    grinning: { id: 'grinning', name: 'Grinning Face', keywords: ['happy', 'smile'], emoji: '😀' },
    thumbsup: {
      id: 'thumbsup',
      name: 'Thumbs Up',
      keywords: ['like'],
      emoji: '👍',
      skins: ['👍🏻', '👍🏼', '👍🏽', '👍🏾', '👍🏿'],
    },
    dog: { id: 'dog', name: 'Dog Face', keywords: ['puppy'], emoji: '🐶' },
  },
};

const defaultProps = {
  data: testData,
};

const e = (id: string) => ({ id, name: id, keywords: [id], emoji: '😀' });

const boundaryData = {
  categories: [
    { id: 'people', label: 'People', emojis: ['a0', 'a1', 'a2', 'a3'] },
    { id: 'nature', label: 'Nature', emojis: ['b0', 'b1', 'b2', 'b3', 'b4', 'b5'] },
  ],
  emojis: Object.fromEntries(
    ['a0', 'a1', 'a2', 'a3', 'b0', 'b1', 'b2', 'b3', 'b4', 'b5'].map((id) => [id, e(id)])
  ),
};

const navData = {
  categories: [
    { id: 'people', label: 'People', emojis: ['a0'] },
    { id: 'nature', label: 'Nature', emojis: ['b0'] },
    { id: 'food', label: 'Food', emojis: ['c0'] },
  ],
  emojis: Object.fromEntries(['a0', 'b0', 'c0'].map((id) => [id, e(id)])),
};

function getGrid(container: HTMLElement) {
  return container.querySelector<HTMLElement>('[role="grid"]')!;
}

function getNavButtons(container: HTMLElement) {
  return Array.from(
    container.querySelector('.mantine-EmojiPicker-categoryNav')!.querySelectorAll('button')
  );
}

function focusNavButton(container: HTMLElement, index: number) {
  const button = getNavButtons(container)[index];
  act(() => button.focus());
  return button;
}

function getActiveEmoji(container: HTMLElement) {
  return container.querySelector('[data-focused]')?.getAttribute('aria-label');
}

function press(element: HTMLElement, key: string, times = 1) {
  for (let i = 0; i < times; i += 1) {
    fireEvent.keyDown(element, { key });
  }
}

function pointerOver(element: Element, x: number) {
  fireEvent.mouseMove(element, { clientX: x, clientY: 10 });
}

describe('@mantine/emoji/EmojiPicker', () => {
  beforeEach(() => {
    mockFirstRow = 0;
  });

  it('renders emoji grid', () => {
    const { container } = render(<EmojiPicker {...defaultProps} />);
    const emojiButtons = container.querySelectorAll('button[role="gridcell"]');
    expect(emojiButtons).toHaveLength(3);
    expect(emojiButtons[0]).toHaveAccessibleName('Grinning Face');
    expect(emojiButtons[1]).toHaveAccessibleName('Thumbs Up');
    expect(emojiButtons[2]).toHaveAccessibleName('Dog Face');
    expect(getGrid(container).querySelector('[aria-selected]')).toBeNull();
  });

  it('renders category labels as grid cells instead of column headers', () => {
    const { getByRole, queryByRole } = render(<EmojiPicker {...defaultProps} />);
    expect(queryByRole('columnheader')).not.toBeInTheDocument();
    for (const { label } of testData.categories) {
      expect(getByRole('gridcell', { name: label })).toHaveTextContent(label);
    }
  });

  it('reports the full grid size and absolute row indices when scrolled to another category', () => {
    mockFirstRow = 3;
    const { container } = render(<EmojiPicker data={boundaryData} columns={3} />);
    const grid = getGrid(container);
    const rows = grid.querySelectorAll('[role="row"]');
    expect(grid).toHaveAttribute('aria-rowcount', '6');
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveTextContent('Nature');
    expect(Array.from(rows, (row) => row.getAttribute('aria-rowindex'))).toEqual(['4', '5', '6']);
  });

  it('updates the row count and indices when filtering the grid', async () => {
    const { container, getByRole, getAllByRole } = render(
      <EmojiPicker data={boundaryData} columns={3} />
    );
    await userEvent.type(getByRole('searchbox'), 'b3');
    expect(getGrid(container)).toHaveAttribute('aria-rowcount', '2');
    const cells = getAllByRole('gridcell');
    expect(cells).toHaveLength(2);
    expect(cells[0]).toHaveAccessibleName('Search Results');
    expect(cells[0].closest('[role="row"]')).toHaveAttribute('aria-rowindex', '1');
    expect(cells[1]).toHaveAccessibleName('b3');
    expect(cells[1].closest('[role="row"]')).toHaveAttribute('aria-rowindex', '2');
  });

  it('calls onEmojiSelect when emoji is clicked', async () => {
    const spy = jest.fn();
    const { container } = render(<EmojiPicker {...defaultProps} onEmojiSelect={spy} />);
    const emojiButton = container.querySelector('[aria-label="Grinning Face"]');
    await userEvent.click(emojiButton!);
    expect(spy).toHaveBeenCalledWith(expect.objectContaining({ id: 'grinning', emoji: '😀' }));
  });

  it('hides search when withSearch is false', () => {
    const { container } = render(<EmojiPicker {...defaultProps} withSearch={false} />);
    expect(container.querySelector('[role="searchbox"]')).not.toBeInTheDocument();
  });

  it('hides category nav when withCategoryNav is false', () => {
    const { container } = render(<EmojiPicker {...defaultProps} withCategoryNav={false} />);
    expect(container.querySelector('button[title="Smileys & People"]')).not.toBeInTheDocument();
  });

  it('shows category nav by default', () => {
    const { container } = render(<EmojiPicker {...defaultProps} />);
    expect(container.querySelector('button[title="Smileys & People"]')).toBeInTheDocument();
  });

  it('hides preview when withPreview is false', () => {
    const { container } = render(
      <EmojiPicker {...defaultProps} withPreview={false} withSkinToneSelector={false} />
    );
    expect(container.querySelector('.mantine-EmojiPicker-preview')).not.toBeInTheDocument();
  });

  it('labels the preview with labels.preview and does not announce hover changes', () => {
    const { container, getByRole } = render(
      <EmojiPicker {...defaultProps} labels={{ preview: 'Vorschau' }} />
    );
    const preview = container.querySelector('.mantine-EmojiPicker-preview')!;
    expect(preview).toHaveAttribute('role', 'group');
    expect(preview).toHaveAttribute('aria-label', 'Vorschau');
    pointerOver(getByRole('gridcell', { name: 'Dog Face' }), 5);
    expect(preview).toHaveTextContent('Dog Face');
    expect(preview.closest('[aria-live]')).toBeNull();
    expect(container.querySelector('[aria-live="polite"]')).toBeEmptyDOMElement();
  });

  it('applies category label overrides', () => {
    const { getByText, queryByText } = render(
      <EmojiPicker {...defaultProps} categoryLabels={{ people: 'Custom People' }} />
    );
    expect(getByText('Custom People')).toBeInTheDocument();
    expect(queryByText('Smileys & People')).not.toBeInTheDocument();
  });

  it('keeps the column when moving down across a category boundary', () => {
    const { container } = render(<EmojiPicker data={boundaryData} columns={3} />);
    const grid = getGrid(container);
    press(grid, 'ArrowRight');
    expect(getActiveEmoji(container)).toBe('a0');
    press(grid, 'ArrowRight', 3);
    expect(getActiveEmoji(container)).toBe('a3');
    press(grid, 'ArrowDown');
    expect(getActiveEmoji(container)).toBe('b0');
    press(grid, 'ArrowRight', 2);
    press(grid, 'ArrowUp');
    expect(getActiveEmoji(container)).toBe('a3');
  });

  it('mirrors ArrowLeft and ArrowRight in the emoji grid in RTL', () => {
    const { container } = render(
      <DirectionProvider initialDirection="rtl" detectDirection={false}>
        <EmojiPicker data={boundaryData} columns={3} />
      </DirectionProvider>
    );
    const grid = getGrid(container);
    press(grid, 'ArrowLeft');
    expect(getActiveEmoji(container)).toBe('a0');
    press(grid, 'ArrowLeft', 2);
    expect(getActiveEmoji(container)).toBe('a2');
    press(grid, 'ArrowRight');
    expect(getActiveEmoji(container)).toBe('a1');
    press(grid, 'ArrowDown');
    expect(getActiveEmoji(container)).toBe('a3');
  });

  it('continues keyboard navigation from the hovered emoji', () => {
    const { container, getByLabelText } = render(<EmojiPicker data={boundaryData} columns={3} />);
    const grid = getGrid(container);
    press(grid, 'ArrowDown', 3);
    pointerOver(getByLabelText('b4'), 5);
    expect(getActiveEmoji(container)).toBeUndefined();
    press(grid, 'ArrowRight');
    expect(getActiveEmoji(container)).toBe('b5');
  });

  it('ignores pointer events without pointer movement', () => {
    const { container, getByLabelText } = render(<EmojiPicker data={boundaryData} columns={3} />);
    const grid = getGrid(container);
    pointerOver(getByLabelText('a1'), 5);
    pointerOver(getByLabelText('b4'), 5);
    press(grid, 'ArrowRight');
    expect(getActiveEmoji(container)).toBe('a2');
  });

  it('selects the clicked emoji with Enter after a click', async () => {
    const spy = jest.fn();
    const { container, getByLabelText } = render(
      <EmojiPicker data={boundaryData} columns={3} onEmojiSelect={spy} />
    );
    const grid = getGrid(container);
    press(grid, 'ArrowDown');
    await userEvent.click(getByLabelText('b1'));
    expect(spy).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'b1' }));
    press(grid, 'Enter');
    expect(spy).toHaveBeenCalledTimes(2);
    expect(spy).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'b1' }));
  });

  it('does not move focus to the emoji button on click', async () => {
    const { container, getByLabelText } = render(<EmojiPicker data={boundaryData} />);
    const search = container.querySelector<HTMLInputElement>('[role="searchbox"]')!;
    search.focus();
    await userEvent.click(getByLabelText('a2'));
    expect(search).toHaveFocus();
  });

  it('selects the first search result with Enter after the query changes', async () => {
    const spy = jest.fn();
    const { container } = render(<EmojiPicker data={boundaryData} onEmojiSelect={spy} />);
    const grid = getGrid(container);
    press(grid, 'ArrowRight', 6);
    const search = container.querySelector<HTMLInputElement>('[role="searchbox"]')!;
    await userEvent.type(search, 'b');
    press(search, 'Enter');
    expect(spy).toHaveBeenCalledWith(expect.objectContaining({ id: 'b0' }));
  });

  it('selects the first search result with Enter after returning to an earlier query', async () => {
    const spy = jest.fn();
    const { container } = render(<EmojiPicker data={boundaryData} onEmojiSelect={spy} />);
    const grid = getGrid(container);
    const search = container.querySelector<HTMLInputElement>('[role="searchbox"]')!;
    await userEvent.type(search, 'b');
    press(grid, 'ArrowRight', 4);
    expect(getActiveEmoji(container)).toBe('b3');
    await userEvent.type(search, '{Backspace}b');
    press(search, 'Enter');
    expect(spy).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'b0' }));
  });

  it('drops the hovered emoji when the query changes and returns to an earlier value', async () => {
    const spy = jest.fn();
    const { container, getByLabelText } = render(
      <EmojiPicker data={boundaryData} onEmojiSelect={spy} />
    );
    const search = container.querySelector<HTMLInputElement>('[role="searchbox"]')!;
    await userEvent.type(search, 'b');
    pointerOver(getByLabelText('b4'), 5);
    pointerOver(getByLabelText('b4'), 8);
    await userEvent.type(search, 'x{Backspace}');
    press(search, 'Enter');
    expect(spy).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'b0' }));
  });

  it('ignores Enter in the search input during IME composition', () => {
    const spy = jest.fn();
    const { container } = render(<EmojiPicker data={boundaryData} onEmojiSelect={spy} />);
    const search = container.querySelector<HTMLInputElement>('[role="searchbox"]')!;
    fireEvent.keyDown(search, { key: 'Enter', isComposing: true });
    fireEvent.keyDown(search, { key: 'ArrowDown', isComposing: true });
    expect(spy).not.toHaveBeenCalled();
    expect(getActiveEmoji(container)).toBeUndefined();
    press(search, 'Enter');
    expect(spy).toHaveBeenCalledWith(expect.objectContaining({ id: 'a0' }));
  });

  it('selects the only search result with Enter', async () => {
    const spy = jest.fn();
    const { container } = render(<EmojiPicker data={boundaryData} onEmojiSelect={spy} />);
    const search = container.querySelector<HTMLInputElement>('[role="searchbox"]')!;
    await userEvent.type(search, 'b3');
    press(search, 'ArrowDown');
    press(search, 'ArrowDown');
    press(search, 'Enter');
    expect(spy).toHaveBeenCalledWith(expect.objectContaining({ id: 'b3' }));
  });

  it('uses per-instance ids for aria-activedescendant', () => {
    const { container } = render(
      <>
        <EmojiPicker data={boundaryData} />
        <EmojiPicker data={boundaryData} />
      </>
    );
    const grids = container.querySelectorAll<HTMLElement>('[role="grid"]');
    press(grids[0], 'ArrowRight');
    press(grids[1], 'ArrowRight');
    const first = grids[0].getAttribute('aria-activedescendant')!;
    const second = grids[1].getAttribute('aria-activedescendant')!;
    expect(first).not.toBe(second);
    expect(document.getElementById(first)).toHaveAttribute('aria-label', 'a0');
    expect(grids[0].contains(document.getElementById(first))).toBe(true);
    expect(grids[1].contains(document.getElementById(second))).toBe(true);
    expect(new Set(Array.from(container.querySelectorAll('[id]'), (el) => el.id)).size).toBe(
      container.querySelectorAll('[id]').length
    );
  });

  it('exposes the active emoji on the search input while navigating from it', async () => {
    const { container } = render(<EmojiPicker data={boundaryData} />);
    const search = container.querySelector<HTMLInputElement>('[role="searchbox"]')!;
    expect(search).not.toHaveAttribute('aria-activedescendant');
    expect(document.getElementById(search.getAttribute('aria-controls')!)).toBe(getGrid(container));

    await userEvent.type(search, 'b');
    press(search, 'ArrowDown');
    press(search, 'ArrowDown');
    const activeId = search.getAttribute('aria-activedescendant')!;
    expect(activeId).toBe(getGrid(container).getAttribute('aria-activedescendant'));
    expect(document.getElementById(activeId)).toHaveAttribute('role', 'gridcell');
    expect(document.getElementById(activeId)).toHaveAttribute('aria-label', 'b0');
    expect(document.getElementById(search.getAttribute('aria-controls')!)).toHaveAttribute(
      'role',
      'grid'
    );
  });

  it('keeps grid aria-activedescendant without the search input', () => {
    const { container } = render(<EmojiPicker data={boundaryData} withSearch={false} />);
    const grid = getGrid(container);
    press(grid, 'ArrowRight');
    const activeId = grid.getAttribute('aria-activedescendant')!;
    expect(document.getElementById(activeId)).toHaveAttribute('role', 'gridcell');
    expect(container.querySelector('[role="searchbox"]')).toBeNull();
  });

  it('does not set aria-activedescendant before grid focus or keyboard navigation', () => {
    const { container } = render(<EmojiPicker data={boundaryData} />);
    expect(getGrid(container)).not.toHaveAttribute('aria-activedescendant');
  });

  it.each(['Enter', 'Space'])('identifies the entry emoji before %s picks it', async (key) => {
    const spy = jest.fn();
    const { getByRole } = render(
      <EmojiPicker
        {...defaultProps}
        withSearch={false}
        withCategoryNav={false}
        onEmojiSelect={spy}
      />
    );
    const grid = getByRole('grid');
    const first = getByRole('gridcell', { name: 'Grinning Face' });
    await userEvent.tab();
    expect(grid).toHaveFocus();
    expect(document.getElementById(grid.getAttribute('aria-activedescendant')!)).toBe(first);
    expect(grid.querySelector('[data-focused]')).toBeNull();
    expect(first).not.toHaveAttribute('aria-selected');
    expect(spy).not.toHaveBeenCalled();

    press(grid, key === 'Space' ? ' ' : key);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(expect.objectContaining({ id: 'grinning' }));
  });

  it('only exposes the entry cell while its row is mounted', () => {
    mockFirstRow = 2;
    const { container, getByRole, rerender } = render(<EmojiPicker {...defaultProps} />);
    const grid = getGrid(container);
    act(() => grid.focus());
    expect(grid).not.toHaveAttribute('aria-activedescendant');

    mockFirstRow = 0;
    rerender(<EmojiPicker {...defaultProps} />);
    const first = getByRole('gridcell', { name: 'Grinning Face' });
    expect(grid).toHaveAttribute('aria-activedescendant', first.id);
    mockFirstRow = 2;
    rerender(<EmojiPicker {...defaultProps} />);
    expect(grid).not.toHaveAttribute('aria-activedescendant');
  });

  it('returns focus to search on Escape without sharing the grid entry cell', async () => {
    const { container, getByRole } = render(<EmojiPicker {...defaultProps} />);
    const search = getByRole('searchbox');
    await userEvent.type(search, 'dog');
    const grid = getGrid(container);
    const dog = getByRole('gridcell', { name: 'Dog Face' });
    act(() => grid.focus());
    expect(grid).toHaveAttribute('aria-activedescendant', dog.id);
    expect(search).not.toHaveAttribute('aria-activedescendant');
    press(grid, 'Escape');
    expect(search).toHaveFocus();
    expect(search).not.toHaveAttribute('aria-activedescendant');
    expect(grid).not.toHaveAttribute('aria-activedescendant');
  });

  it('does not steal focus on Escape handled by an outer layer', () => {
    const { container, getByText } = render(
      <div
        onKeyDownCapture={(event) => {
          if (event.key === 'Escape') {
            getByText('trigger').focus();
          }
        }}
      >
        <button type="button">trigger</button>
        <EmojiPicker data={boundaryData} />
      </div>
    );
    const grid = getGrid(container);
    act(() => grid.focus());
    press(grid, 'Escape');
    expect(getByText('trigger')).toHaveFocus();
  });

  it('renders the grid as a single tab stop on the scroll viewport', () => {
    const { container } = render(<EmojiPicker data={boundaryData} />);
    const grid = getGrid(container);
    expect(grid).toHaveClass('mantine-ScrollArea-viewport');
    expect(grid).toHaveAttribute('tabindex', '0');
    expect(grid).toHaveAttribute('aria-label', 'Emojis');
    const content = container.querySelector('.mantine-EmojiPicker-content')!;
    expect(content.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
    expect(content).not.toHaveAttribute('tabindex');
    expect(content.querySelectorAll('[data-category] [role="gridcell"]')).toHaveLength(2);
  });

  it('clears search with the clear button and keeps focus in the search input', async () => {
    const { container, getByLabelText } = render(
      <EmojiPicker data={boundaryData} labels={{ clearSearch: 'Suche leeren' }} />
    );
    const search = container.querySelector<HTMLInputElement>('[role="searchbox"]')!;
    await userEvent.type(search, 'b');
    await userEvent.click(getByLabelText('Suche leeren'));
    expect(search).toHaveValue('');
    expect(search).toHaveFocus();
  });

  it('scrolls to the category header and highlights the anchor on the first ArrowDown', async () => {
    mockScrollToIndex.mockClear();
    const { container, getByLabelText, getByRole } = render(
      <EmojiPicker data={boundaryData} columns={3} />
    );
    await userEvent.click(getByLabelText('Nature'));
    expect(mockScrollToIndex).toHaveBeenLastCalledWith(3, { align: 'start' });
    const grid = getGrid(container);
    const first = getByRole('gridcell', { name: 'b0' });
    act(() => grid.focus());
    expect(grid).toHaveAttribute('aria-activedescendant', first.id);
    expect(getActiveEmoji(container)).toBeUndefined();
    press(grid, 'ArrowDown');
    expect(grid).toHaveAttribute('aria-activedescendant', first.id);
    expect(getActiveEmoji(container)).toBe('b0');
    expect(mockScrollToIndex).toHaveBeenLastCalledWith(4, { align: 'auto' });
    press(grid, 'ArrowDown');
    const next = getByRole('gridcell', { name: 'b3' });
    expect(grid).toHaveAttribute('aria-activedescendant', next.id);
    expect(getActiveEmoji(container)).toBe('b3');
    expect(grid.querySelector('[aria-selected]')).toBeNull();
  });

  it('keeps the category nav while searching', async () => {
    const { container } = render(<EmojiPicker data={boundaryData} columns={3} />);
    const search = container.querySelector<HTMLInputElement>('[role="searchbox"]')!;
    await userEvent.type(search, 'b');
    expect(getNavButtons(container).map((button) => button.title)).toEqual(['People', 'Nature']);
  });

  it('clears the search and scrolls to the category on category nav click while searching', async () => {
    mockScrollToIndex.mockClear();
    const { container, getByLabelText } = render(<EmojiPicker data={boundaryData} columns={3} />);
    const search = container.querySelector<HTMLInputElement>('[role="searchbox"]')!;
    await userEvent.type(search, 'b');
    await userEvent.click(getByLabelText('Nature'));
    expect(search.value).toBe('');
    expect(mockScrollToIndex).toHaveBeenLastCalledWith(3, { align: 'start' });
  });

  it('focuses the search input without scrolling when autoFocus is set', () => {
    const spy = jest.spyOn(HTMLElement.prototype, 'focus');
    const { container } = render(<EmojiPicker data={boundaryData} autoFocus />);
    const search = container.querySelector<HTMLInputElement>('[role="searchbox"]')!;
    expect(search).toHaveFocus();
    expect(spy).toHaveBeenCalledWith({ preventScroll: true });
    spy.mockRestore();
  });

  it('applies category label overrides to category nav buttons', () => {
    const { container } = render(
      <EmojiPicker {...defaultProps} categoryLabels={{ people: 'Custom People' }} />
    );
    expect(container.querySelector('button[aria-label="Custom People"]')).toHaveAttribute(
      'title',
      'Custom People'
    );
  });

  it('does not render nav buttons for empty categories', () => {
    const { container } = render(
      <EmojiPicker
        data={{
          ...testData,
          categories: [{ id: 'frequent', label: 'Frequent', emojis: [] }, ...testData.categories],
        }}
      />
    );
    expect(container.querySelector('button[aria-label="Frequent"]')).not.toBeInTheDocument();
  });

  it('renders the category nav as a single tab stop', () => {
    const { container } = render(<EmojiPicker data={navData} />);
    expect(getNavButtons(container).map((button) => button.tabIndex)).toEqual([0, -1, -1]);
  });

  it('moves focus between category nav buttons with ArrowRight and wraps to the first button', () => {
    const { container } = render(<EmojiPicker data={navData} />);
    const [people, nature, food] = getNavButtons(container);
    press(focusNavButton(container, 0), 'ArrowRight');
    expect(nature).toHaveFocus();
    press(nature, 'ArrowRight');
    expect(food).toHaveFocus();
    press(food, 'ArrowRight');
    expect(people).toHaveFocus();
  });

  it('wraps focus from the first to the last category nav button with ArrowLeft', () => {
    const { container } = render(<EmojiPicker data={navData} />);
    press(focusNavButton(container, 0), 'ArrowLeft');
    expect(getNavButtons(container)[2]).toHaveFocus();
  });

  it('moves focus to the first and last category nav buttons with Home and End', () => {
    const { container } = render(<EmojiPicker data={navData} />);
    const [people, nature, food] = getNavButtons(container);
    press(focusNavButton(container, 1), 'End');
    expect(food).toHaveFocus();
    press(food, 'Home');
    expect(people).toHaveFocus();
    expect(nature).not.toHaveFocus();
  });

  it('moves focus to the previous category nav button with ArrowRight in RTL', () => {
    const { container } = render(
      <DirectionProvider initialDirection="rtl" detectDirection={false}>
        <EmojiPicker data={navData} />
      </DirectionProvider>
    );
    const [people, nature] = getNavButtons(container);
    press(focusNavButton(container, 1), 'ArrowRight');
    expect(people).toHaveFocus();
    press(people, 'ArrowLeft');
    expect(nature).toHaveFocus();
  });

  it('moves the category nav tab stop to the focused button', () => {
    const { container } = render(<EmojiPicker data={navData} />);
    press(focusNavButton(container, 0), 'ArrowRight');
    expect(getNavButtons(container).map((button) => button.tabIndex)).toEqual([-1, 0, -1]);
  });

  it('does not scroll the grid when a category nav button receives focus through the arrows', () => {
    const { container } = render(<EmojiPicker data={navData} />);
    mockScrollToIndex.mockClear();
    press(focusNavButton(container, 0), 'ArrowRight');
    expect(mockScrollToIndex).not.toHaveBeenCalled();
  });

  it('derives emoji font size from emojiSize', () => {
    const { container } = render(<EmojiPicker {...defaultProps} emojiSize={48} />);
    const root = container.querySelector<HTMLElement>('.mantine-EmojiPicker-root')!;
    expect(root.style.getPropertyValue('--ep-emoji-fz')).toBe(
      'calc(1.8125rem * var(--mantine-scale))'
    );
  });

  it('describes the empty focus target when there is no search field or emoji grid', () => {
    const props = {
      withSearch: false,
      withPreview: false,
      withSkinToneSelector: false,
      labels: { noResults: 'Keine gespeicherten Reaktionen' },
    };
    const { container, getByRole, getByText, rerender } = render(
      <EmojiPicker {...props} data={{ categories: [], emojis: {} }} />
    );
    const viewport = container.querySelector<HTMLElement>('[data-scrollarea-viewport]')!;
    const notice = getByText(props.labels.noResults);
    expect(viewport).toHaveAttribute('tabindex', '-1');
    expect(document.getElementById(viewport.getAttribute('aria-describedby')!)).toBe(notice);
    act(() => viewport.focus());
    expect(viewport).toHaveFocus();
    expect(viewport).toHaveAccessibleDescription(props.labels.noResults);

    rerender(<EmojiPicker {...props} data={testData} searchValue="zzz" />);
    expect(getByText(props.labels.noResults)).toBe(notice);
    expect(viewport).toHaveFocus();
    expect(viewport).toHaveAccessibleDescription(props.labels.noResults);

    rerender(<EmojiPicker {...props} data={testData} searchValue="" />);
    expect(getByRole('grid')).toBe(viewport);
    expect(viewport).toHaveFocus();
    expect(viewport).not.toHaveAttribute('aria-describedby');
    expect(notice).toBeEmptyDOMElement();
  });

  it('combines viewport descriptions with the custom empty notice once', () => {
    const picker = (withScope: boolean) => (
      <>
        <span id="hint">Private</span>
        <span id="scope">This workspace</span>
        <EmojiPicker
          data={{ categories: [], emojis: {} }}
          withSearch={false}
          emptySearchContent={<span>Keine Treffer</span>}
          attributes={{ empty: { id: 'notice', lang: 'de' } }}
          scrollAreaProps={{
            viewportProps: { id: 'saved', 'aria-label': 'Reactions', 'aria-describedby': 'hint' },
            attributes: {
              viewport: withScope ? { 'aria-describedby': 'scope  hint' } : { lang: 'en' },
            },
          }}
        />
      </>
    );
    const { container, getByText, rerender } = render(picker(true));
    const viewport = container.querySelector('[data-scrollarea-viewport]');
    const notice = getByText('Keine Treffer').closest('[aria-live="polite"]');
    expect(notice).toHaveAttribute('id', 'notice');
    expect(notice).toHaveAttribute('lang', 'de');
    expect(viewport).toHaveAttribute('id', 'saved');
    expect(viewport).toHaveAttribute('aria-label', 'Reactions');
    expect(viewport).toHaveAccessibleDescription('Private This workspace Keine Treffer');

    rerender(picker(false));
    expect(viewport).toHaveAccessibleDescription('Private Keine Treffer');
  });

  it.each(['aria-description', 'title'] as const)('does not mask a viewport %s', (attribute) => {
    const { container } = render(
      <EmojiPicker
        data={{ categories: [], emojis: {} }}
        withSearch={false}
        scrollAreaProps={{ viewportProps: { [attribute]: 'Save a reaction first' } }}
      />
    );
    const viewport = container.querySelector('[data-scrollarea-viewport]');
    expect(viewport).toHaveAttribute(attribute, 'Save a reaction first');
    expect(viewport).not.toHaveAttribute('aria-describedby');
  });

  it('renders empty search content inside the scroll area', async () => {
    const { container } = render(
      <EmojiPicker data={boundaryData} scrollAreaProps={{ style: { height: 500 } }} />
    );
    const search = container.querySelector<HTMLInputElement>('[role="searchbox"]')!;
    await userEvent.type(search, 'zzz');
    const empty = container.querySelector('.mantine-EmojiPicker-empty')!;
    expect(empty).toHaveTextContent('No emojis found');
    const content = container.querySelector<HTMLElement>('.mantine-EmojiPicker-content')!;
    expect(content.contains(empty)).toBe(true);
    expect(content.style.height).toBe('500px');
    expect(container.querySelector('[role="grid"]')).not.toBeInTheDocument();
  });

  it('reuses one polite region for repeated empty searches with custom content', async () => {
    const message = 'Keine Treffer';
    const { container, getByRole, getByText, queryByRole, queryByText } = render(
      <EmojiPicker
        {...defaultProps}
        emptySearchContent={<span>{message}</span>}
        styles={{ empty: { display: 'grid' } }}
      />
    );
    const search = getByRole('searchbox');
    const region = container.querySelector<HTMLElement>('[aria-live="polite"]');
    expect(region).toBeEmptyDOMElement();
    expect(region).toHaveStyle({ display: 'flex' });
    expect(getByRole('grid')).not.toContainElement(region);
    await userEvent.type(search, 'dog');

    for (let i = 0; i < 2; i += 1) {
      await userEvent.keyboard('x');
      expect(getByText(message).closest('[aria-live="polite"]')).toBe(region);
      expect(region).toHaveStyle({ display: 'grid' });
      expect(queryByText('No emojis found')).not.toBeInTheDocument();
      expect(queryByRole('grid')).not.toBeInTheDocument();
      expect(container.querySelector('[data-scrollarea-viewport]')).not.toHaveAttribute(
        'aria-describedby'
      );
      expect(search).not.toHaveAttribute('aria-controls');
      expect(search).not.toHaveAttribute('aria-activedescendant');

      await userEvent.keyboard('{Backspace}');
      expect(region).toBeInTheDocument();
      expect(region).toBeEmptyDOMElement();
      expect(region).toHaveStyle({ display: 'flex' });
      expect(getByRole('grid')).not.toContainElement(region);
      expect(getByRole('gridcell', { name: 'Dog Face' })).toBeInTheDocument();
    }
  });

  it('does not consume an outer Input.Wrapper context in the search input', () => {
    const { container } = render(
      <Input.Wrapper label="Label" description="Description" id="outer">
        <EmojiPicker data={boundaryData} />
      </Input.Wrapper>
    );
    const search = container.querySelector('[role="searchbox"]')!;
    expect(search).not.toHaveAttribute('id', 'outer');
    expect(search).not.toHaveAttribute('aria-describedby');
  });

  it('moves focus into the skin tone dropdown and returns it to the trigger after picking', async () => {
    const spy = jest.fn();
    const { getByLabelText } = render(<EmojiPicker {...defaultProps} onSkinToneChange={spy} />);
    const trigger = getByLabelText('Skin tone');
    await userEvent.click(trigger);
    await waitFor(() => expect(getByLabelText('Dark skin tone')).toBeInTheDocument());
    await waitFor(() =>
      expect(document.activeElement?.closest('.mantine-Popover-dropdown')).not.toBeNull()
    );
    await userEvent.click(getByLabelText('Dark skin tone'));
    expect(spy).toHaveBeenCalledWith(5);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
    expect(getByLabelText('Skin tone')).toHaveFocus();
  });

  it('focuses the selected skin tone when the skin tone dropdown opens', async () => {
    const { getByLabelText } = render(<EmojiPicker {...defaultProps} defaultSkinTone={5} />);
    await userEvent.click(getByLabelText('Skin tone'));
    await waitFor(() => expect(getByLabelText('Dark skin tone')).toHaveFocus());
    expect(getByLabelText('Dark skin tone')).toHaveAttribute('aria-pressed', 'true');
  });

  it('describes the committed skin tone on return without renaming the trigger', async () => {
    const { getByLabelText } = render(<EmojiPicker {...defaultProps} defaultSkinTone={3} />);
    const trigger = getByLabelText('Skin tone');
    expect(trigger).toHaveAccessibleDescription('Medium skin tone');
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(getByLabelText('Medium skin tone')).toHaveFocus());
    await userEvent.tab();
    expect(getByLabelText('Medium-dark skin tone')).toHaveFocus();
    expect(trigger).toHaveAccessibleDescription('Medium skin tone');
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(trigger).toHaveAccessibleName('Skin tone');
    expect(trigger).toHaveAccessibleDescription('Medium-dark skin tone');
    expect(trigger).toHaveAttribute('title', 'Skin tone');
  });

  it('uses the current translated option and skips unavailable tones', () => {
    const labels = { skinTone: 'Teinte', skinToneLight: 'Clair' };
    const { getByLabelText, rerender } = render(
      <EmojiPicker {...defaultProps} labels={labels} skinTone={1} />
    );
    const trigger = getByLabelText('Teinte');
    expect(trigger).toHaveAccessibleDescription('Clair');
    rerender(<EmojiPicker {...defaultProps} skinTone={9} />);
    expect(trigger).not.toHaveAttribute('aria-description');
    rerender(<EmojiPicker {...defaultProps} skinTone={0} />);
    expect(trigger).toHaveAccessibleDescription('Default skin tone');
  });

  it('keeps authored trigger help and restores the tone when help is removed', () => {
    const view = (help = true) => (
      <MantineProvider
        env="test"
        theme={{
          components: {
            Popover: { defaultProps: { attributes: { dropdown: { 'data-popup': 'picker' } } } },
            PopoverTarget: {
              defaultProps: {
                role: 'button',
                attributes: { root: { 'aria-describedby': help ? 'tone-help' : undefined } },
              },
            },
          },
        }}
      >
        <span id="tone-help">Guide</span>
        <EmojiPicker {...defaultProps} skinTone={1} />
      </MantineProvider>
    );
    const { getByLabelText, rerender } = render(view(true));
    const trigger = getByLabelText('Skin tone');
    expect(trigger).toHaveAccessibleDescription('Guide');
    expect(trigger).not.toHaveAttribute('aria-description');
    rerender(view(false));
    expect(trigger).toHaveAccessibleDescription('Light skin tone');
  });
});
