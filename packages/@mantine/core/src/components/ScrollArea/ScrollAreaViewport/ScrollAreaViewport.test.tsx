import { fireEvent } from '@testing-library/react';
import { render, screen } from '@mantine-tests/core';
import { ScrollArea, ScrollAreaProps } from '../ScrollArea';

function renderLog({ viewportProps, ...props }: ScrollAreaProps = {}, scrollLimit = 360) {
  const { container } = render(
    <ScrollArea
      scrollbars={false}
      {...props}
      viewportProps={{ role: 'region', 'aria-label': 'Travel log', tabIndex: 0, ...viewportProps }}
    />
  );
  const viewport = screen.getByRole('region', { name: 'Travel log' });
  Object.defineProperties(viewport, {
    clientHeight: { value: 120 },
    scrollHeight: { value: 480 },
    clientWidth: { value: 240 },
    scrollWidth: { value: 260 },
    scrollBy: {
      value: ({ top = 0, left = 0 }: ScrollToOptions) => {
        viewport.scrollTop = Math.max(0, Math.min(scrollLimit, viewport.scrollTop + top));
        const rtl = viewport.style.direction === 'rtl';
        viewport.scrollLeft = Math.max(
          rtl ? -20 : 0,
          Math.min(rtl ? 0 : 20, viewport.scrollLeft + left)
        );
      },
    },
  });
  viewport.focus();
  return { container, viewport };
}

describe('@mantine/core/ScrollAreaViewport', () => {
  it('pages a focused viewport without tracks and releases the key at a boundary', () => {
    const { container, viewport } = renderLog({ children: 'Dawn to Stars' });

    expect(container.querySelector('.mantine-ScrollArea-scrollbar')).toBeNull();
    expect(viewport).toHaveStyle({ overflowX: 'hidden', overflowY: 'hidden' });
    expect(fireEvent.keyDown(viewport, { key: 'PageDown' })).toBe(false);
    expect(viewport.scrollTop).toBe(120);
    expect(viewport).toHaveFocus();
    fireEvent.keyDown(viewport, { key: 'End' });
    expect(viewport.scrollTop).toBe(360);
    expect(fireEvent.keyDown(viewport, { key: 'PageDown' })).toBe(true);
    fireEvent.keyDown(viewport, { key: 'PageUp' });
    expect(viewport.scrollTop).toBe(240);
    fireEvent.keyDown(viewport, { key: 'Home' });
    expect(viewport.scrollTop).toBe(0);
    expect(fireEvent.keyDown(viewport, { key: 'ArrowUp' })).toBe(true);
  });

  it.each(['ltr', 'rtl'] as const)('respects horizontal bounds in %s', (direction) => {
    const { viewport } = renderLog({ viewportProps: { style: { direction } } });
    const key = direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    expect(fireEvent.keyDown(viewport, { key })).toBe(false);
    expect(viewport.scrollLeft).toBe(direction === 'rtl' ? -20 : 20);
    expect(fireEvent.keyDown(viewport, { key })).toBe(true);
    expect(viewport.scrollTop).toBe(0);
  });

  it('leaves an outward key to the parent when the browser stops short of the rounded limit', () => {
    const { viewport } = renderLog({}, 359.75);
    viewport.scrollTop = 359.75;
    expect(fireEvent.keyDown(viewport, { key: 'ArrowDown' })).toBe(true);
    expect(viewport.scrollTop).toBe(359.75);
    expect(fireEvent.keyDown(viewport, { key: 'ArrowUp' })).toBe(false);
    expect(viewport.scrollTop).toBeLessThan(359.75);
  });

  it('honors a canceled viewport key and leaves descendants and shortcuts alone', () => {
    const onKeyDown = jest.fn((event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'PageDown') {
        event.preventDefault();
      }
    });
    const { viewport } = renderLog({
      viewportProps: { onKeyDown },
      children: <input aria-label="Note" />,
    });

    fireEvent.keyDown(viewport, { key: 'PageDown' });
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(fireEvent.keyDown(viewport, { key: 'End', ctrlKey: true })).toBe(true);
    expect(fireEvent.keyDown(viewport, { key: 'ArrowDown', isComposing: true })).toBe(true);
    expect(fireEvent.keyDown(viewport, { key: 'Tab' })).toBe(true);
    const input = screen.getByRole('textbox');
    input.focus();
    expect(fireEvent.keyDown(input, { key: 'End' })).toBe(true);
    expect(viewport.scrollTop).toBe(0);
  });

  it('does not take over a key after the consumer moved focus', () => {
    const { viewport } = renderLog({
      viewportProps: { onKeyDown: () => screen.getByRole('button').focus() },
      children: <button type="button">Edit</button>,
    });

    expect(fireEvent.keyDown(viewport, { key: 'PageDown' })).toBe(true);
    expect(screen.getByRole('button')).toHaveFocus();
    expect(viewport.scrollTop).toBe(0);
  });

  it('leaves native viewport overflow overrides to the browser', () => {
    const { viewport } = renderLog({ viewportProps: { style: { overflowY: 'auto' } } });
    expect(fireEvent.keyDown(viewport, { key: 'PageDown' })).toBe(true);
    expect(viewport.scrollTop).toBe(0);
  });

  it('does not add a tab stop when tracks are omitted', () => {
    const { viewport } = renderLog({ viewportProps: { tabIndex: undefined } });
    expect(viewport).not.toHaveAttribute('tabindex');
  });

  it.each([undefined, 'x', 'y', 'xy'] as const)(
    'does not intercept keys for enabled or restricted axes with scrollbars=%s',
    (scrollbars) => {
      const { viewport } = renderLog({ scrollbars, type: 'never' });
      expect(fireEvent.keyDown(viewport, { key: 'PageDown' })).toBe(true);
      expect(fireEvent.keyDown(viewport, { key: 'ArrowRight' })).toBe(true);
      expect(viewport.scrollTop).toBe(0);
      expect(viewport.scrollLeft).toBe(0);
    }
  );
});
