import { MantineProvider } from '@mantine/core';
import { render, userEvent } from '@mantine-tests/core';
import { EmojiPicker } from './EmojiPicker';

const data = {
  categories: [{ id: 'pets', label: 'Pets', emojis: ['dog'] }],
  emojis: { dog: { id: 'dog', name: 'Dog', keywords: ['puppy'], emoji: '🐶' } },
};

describe('@mantine/emoji/EmojiPicker search description', () => {
  it('describes a focused search with the existing notice until matches return', async () => {
    const { container, getByRole } = render(<EmojiPicker data={data} />);
    const search = getByRole('searchbox');
    const notice = container.querySelector('[aria-live="polite"]')!;
    await userEvent.type(search, 'dog');
    for (let i = 0; i < 2; i += 1) {
      await userEvent.keyboard('x');
      expect(search).toHaveFocus();
      expect(search).toHaveAccessibleDescription('No emojis found');
      expect(document.getElementById(search.getAttribute('aria-describedby')!)).toBe(notice);
      expect(search).not.toHaveAttribute('aria-controls');
      expect(container.querySelector('[data-scrollarea-viewport]')).not.toHaveAttribute(
        'aria-describedby'
      );
      await userEvent.keyboard('{Backspace}');
      expect(search).toHaveFocus();
      expect(search).not.toHaveAttribute('aria-describedby');
      expect(search).toHaveAttribute('aria-controls', getByRole('grid').id);
      expect(notice).toBeEmptyDOMElement();
    }
  });

  it('follows committed results and the custom notice ID, excluding blank queries', () => {
    const empty = { categories: [], emojis: {} };
    const picker = (searchValue: string, id: string, hasData = false) => (
      <EmojiPicker
        data={hasData ? data : empty}
        searchValue={searchValue}
        emptySearchContent={<span>Keine Treffer</span>}
        attributes={{ empty: { id } }}
      />
    );
    const { getByRole, rerender } = render(picker('  ', 'empty'));
    const search = getByRole('searchbox');
    expect(search).not.toHaveAttribute('aria-describedby');
    rerender(picker('dog', 'empty'));
    expect(search).toHaveAttribute('aria-describedby', 'empty');
    rerender(picker('dog', 'other'));
    expect(search).toHaveAttribute('aria-describedby', 'other');
    expect(search).toHaveAccessibleDescription('Keine Treffer');
    rerender(picker('dog', 'other', true));
    expect(search).not.toHaveAttribute('aria-describedby');
  });

  it('does not repeat the search name or point the field to its own ID', () => {
    const picker = (id: string, label: string) => (
      <EmojiPicker
        data={data}
        searchValue="zz"
        attributes={{ empty: { id: 'notice' } }}
        searchInputProps={{ attributes: { input: { id, 'aria-label': label } } }}
      />
    );
    const { getByRole, rerender } = render(picker('search', 'No   emojis found'));
    const search = getByRole('searchbox');
    expect(search).not.toHaveAttribute('aria-describedby');
    rerender(picker('notice', 'Search'));
    expect(search).not.toHaveAttribute('aria-describedby');
    rerender(picker('search', 'Search'));
    expect(search).toHaveAttribute('aria-describedby', 'notice');
  });

  it('preserves input and slot help and restores notice readback when help is removed', () => {
    const picker = (hint?: string, title?: string) => (
      <MantineProvider
        env="test"
        theme={{ components: { Input: { defaultProps: () => ({ title }) } } }}
      >
        <span id="hint">Try another language</span>
        <EmojiPicker
          data={data}
          searchValue="zz"
          searchInputProps={hint ? { attributes: { input: { 'aria-describedby': hint } } } : {}}
        />
      </MantineProvider>
    );
    const { getByRole, rerender } = render(picker('hint', 'Help'));
    const search = getByRole('searchbox');
    expect(search).toHaveAccessibleDescription('Try another language');
    rerender(picker(undefined, 'Help'));
    expect(search).toHaveAccessibleDescription('Help');
    expect(search).not.toHaveAttribute('aria-describedby');
    rerender(picker());
    expect(search).toHaveAccessibleDescription('No emojis found');
  });

  it('uses the notice when optional direct help is unset, respecting Input defaults', () => {
    const searchInputProps = { size: 'sm', 'aria-describedby': undefined };
    const picker = (help?: string) => (
      <MantineProvider
        env="test"
        theme={{ components: { Input: { defaultProps: { 'aria-describedby': help } } } }}
      >
        <span id="hint">Try a keyword</span>
        <EmojiPicker data={data} searchValue="zz" searchInputProps={searchInputProps} />
      </MantineProvider>
    );
    const { getByRole, rerender } = render(picker('hint'));
    const search = getByRole('searchbox');
    expect(search).toHaveAccessibleDescription('Try a keyword');
    rerender(picker());
    expect(search).toHaveAccessibleDescription('No emojis found');
  });

  it('restores notice readback when a slot hint becomes undefined', () => {
    const picker = (hint?: string) => (
      <>
        <span id="hint">Try a keyword</span>
        <EmojiPicker
          data={data}
          searchValue="zz"
          searchInputProps={{ attributes: { input: { 'aria-describedby': hint } } }}
        />
      </>
    );
    const { getByRole, rerender } = render(picker('hint'));
    const search = getByRole('searchbox');
    expect(search).toHaveAccessibleDescription('Try a keyword');
    rerender(picker());
    expect(search).toHaveAccessibleDescription('No emojis found');
  });

  it('compares a numeric slot label with the notice as rendered text', () => {
    const picker = (label: number) => (
      <EmojiPicker
        data={data}
        searchValue="zz"
        emptySearchContent="0"
        searchInputProps={{ attributes: { input: { 'aria-label': label } } }}
      />
    );
    const { getByRole, rerender } = render(picker(0));
    const search = getByRole('searchbox', { name: '0' });
    expect(search).not.toHaveAttribute('aria-describedby');
    rerender(picker(1));
    expect(search).toHaveAccessibleDescription('0');
  });
});
