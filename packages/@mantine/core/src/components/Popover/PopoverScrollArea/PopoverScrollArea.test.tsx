import { waitFor } from '@testing-library/react';
import { render, screen } from '@mantine-tests/core';
import { Combobox } from '../../Combobox';
import { Menu } from '../../Menu';
import { Popover } from '../Popover';
import { PopoverScrollArea } from './PopoverScrollArea';

function TestContainer({
  padding,
  direction,
  ...props
}: { padding: string; direction?: 'ltr' | 'rtl' } & Popover.ScrollArea.Props) {
  return (
    <div style={{ padding, direction }}>
      <PopoverScrollArea data-testid="scroll-area" mah={100} {...props}>
        content
      </PopoverScrollArea>
    </div>
  );
}

const getGutter = (side?: 'top' | 'bottom') =>
  screen
    .getByTestId('scroll-area')
    .style.getPropertyValue(`--popover-scroll-area-gutter${side ? `-${side}` : ''}`);

describe('@mantine/core/PopoverScrollArea', () => {
  it('uses the top, bottom and inline-end padding of the parent element as gutters', () => {
    render(<TestContainer padding="4px 12px 6px 8px" />);
    expect(getGutter()).toBe('12px');
    expect(getGutter('top')).toBe('4px');
    expect(getGutter('bottom')).toBe('6px');
  });

  it('extends through unpadded wrappers without overlapping a header', () => {
    render(
      <div style={{ padding: '4px 10px' }}>
        <div>Header</div>
        <div>
          <PopoverScrollArea data-testid="scroll-area" mah={100}>
            content
          </PopoverScrollArea>
        </div>
      </div>
    );
    expect(getGutter()).toBe('10px');
    expect(getGutter('top')).toBe('0px');
    expect(getGutter('bottom')).toBe('4px');
  });

  it('does not extend over a text footer when the dropdown only has vertical padding', () => {
    render(
      <div style={{ padding: '8px 0', position: 'absolute' }}>
        <PopoverScrollArea data-testid="scroll-area">content</PopoverScrollArea>
        Footer
      </div>
    );
    expect(getGutter('top')).toBe('8px');
    expect(getGutter('bottom')).toBe('0px');
  });

  it('updates the gutters when siblings change without remounting the scroll area', async () => {
    const scrollArea = <PopoverScrollArea data-testid="scroll-area">content</PopoverScrollArea>;
    const dropdown = (header: boolean) => (
      <div style={{ padding: '8px' }}>
        {header && <div>Header</div>}
        <div>{scrollArea}</div>
        {!header && <div>Footer</div>}
      </div>
    );
    const { rerender } = render(dropdown(false));
    expect(getGutter('top')).toBe('8px');
    expect(getGutter('bottom')).toBe('0px');

    rerender(dropdown(true));
    await waitFor(() => {
      expect(getGutter('top')).toBe('0px');
      expect(getGutter('bottom')).toBe('8px');
    });
  });

  it('extends to the dropdown edge when it has an arrow', () => {
    render(
      <Popover opened withArrow withinPortal={false}>
        <Popover.Target>
          <button type="button">Target</button>
        </Popover.Target>
        <Popover.Dropdown style={{ padding: '8px' }}>
          <Popover.ScrollArea data-testid="scroll-area">content</Popover.ScrollArea>
        </Popover.Dropdown>
      </Popover>
    );
    expect(getGutter('bottom')).toBe('8px');
  });

  it('applies gutters before restoring the initial scroll position', () => {
    const scrollTo = jest.fn(() => getGutter('bottom'));
    render(
      <TestContainer
        padding="8px"
        startScrollPosition={{ y: 200 }}
        viewportRef={(viewport) => {
          if (viewport) {
            viewport.scrollTo = scrollTo;
          }
        }}
      />
    );
    expect(scrollTo).toHaveReturnedWith('8px');
  });

  it('stops at the absolutely positioned dropdown when it has no padding', () => {
    render(
      <div style={{ padding: '4px 10px' }}>
        <div style={{ position: 'absolute', padding: 0 }}>
          <div>
            <PopoverScrollArea data-testid="scroll-area" mah={100}>
              content
            </PopoverScrollArea>
          </div>
        </div>
      </div>
    );
    expect(getGutter()).toBe('0px');
    expect(getGutter('top')).toBe('0px');
    expect(getGutter('bottom')).toBe('0px');
  });

  it('uses left padding of the parent element in rtl direction', () => {
    render(<TestContainer padding="4px 12px 4px 8px" direction="rtl" />);
    expect(getGutter()).toBe('8px');
  });

  it('offsets content by default and allows disabling it', () => {
    const { rerender } = render(<TestContainer padding="0" />);
    expect(screen.getByTestId('scroll-area')).toHaveAttribute('data-offset-content');
    rerender(<TestContainer padding="0" offsetScrollbars={false} />);
    expect(screen.getByTestId('scroll-area')).not.toHaveAttribute('data-offset-content');
  });

  it('sets 4px scrollbar size by default', () => {
    render(<TestContainer padding="0" />);
    const root = screen.getByTestId('scroll-area').querySelector('.mantine-ScrollArea-root');
    expect((root as HTMLElement).style.getPropertyValue('--scrollarea-scrollbar-size')).toContain(
      '0.25rem'
    );
  });

  it('merges user classNames with viewport class', () => {
    render(<TestContainer padding="0" classNames={{ viewport: 'test-viewport' }} />);
    const viewport = screen
      .getByTestId('scroll-area')
      .querySelector('.mantine-ScrollArea-viewport');
    expect(viewport).toHaveClass('test-viewport');
    expect(viewport!.className).toContain('scrollAreaViewport');
  });

  it('is exposed as Popover.ScrollArea, Menu.ScrollArea and Combobox.ScrollArea', () => {
    expect(Popover.ScrollArea).toBe(PopoverScrollArea);
    expect(Menu.ScrollArea).toBe(PopoverScrollArea);
    expect(Combobox.ScrollArea).toBe(PopoverScrollArea);
  });

  it('has correct displayName', () => {
    expect(PopoverScrollArea.displayName).toBe('@mantine/core/PopoverScrollArea');
  });
});
