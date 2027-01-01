import { useState } from 'react';
import { act, fireEvent } from '@testing-library/react';
import { createPortal } from 'react-dom';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { Tabs } from '../Tabs';
import { Scroller, ScrollerProps, ScrollerStylesNames } from './Scroller';

const defaultProps: ScrollerProps = {
  children: <div style={{ width: 1000 }}>Test content</div>,
};

describe('@mantine/core/Scroller', () => {
  tests.axe([
    <Scroller {...defaultProps} key="1" />,
    <Scroller {...defaultProps} showStartControl showEndControl key="2" />,
    <Tabs defaultValue="1" key="3">
      <Scroller showStartControl showEndControl>
        <Tabs.List>
          <Tabs.Tab value="1">Tab 1</Tabs.Tab>
          <Tabs.Tab value="2">Tab 2</Tabs.Tab>
        </Tabs.List>
      </Scroller>
    </Tabs>,
  ]);

  tests.itSupportsSystemProps<ScrollerProps, ScrollerStylesNames>({
    component: Scroller,
    props: defaultProps,
    varsResolver: true,
    children: true,
    displayName: '@mantine/core/Scroller',
    stylesApiSelectors: ['root', 'container', 'content'],
  });

  it('supports custom scrollAmount prop', async () => {
    const scrollBy = jest.fn();
    const originalScrollBy = HTMLElement.prototype.scrollBy;
    HTMLElement.prototype.scrollBy = scrollBy;

    try {
      render(<Scroller {...defaultProps} scrollAmount={500} showEndControl />);
      await userEvent.click(screen.getByLabelText('Scroll right'));
      expect(scrollBy).toHaveBeenCalledWith(expect.objectContaining({ left: 500 }));
    } finally {
      HTMLElement.prototype.scrollBy = originalScrollBy;
    }
  });

  it('resolves controlSize from theme sizes and numbers', () => {
    const { container, rerender } = render(<Scroller controlSize="xl">test</Scroller>);
    expect(container.querySelector('.mantine-Scroller-root')).toHaveStyle({
      '--scroller-control-size': 'var(--scroller-control-size-xl)',
    });
    rerender(<Scroller controlSize={80}>test</Scroller>);
    expect(container.querySelector('.mantine-Scroller-root')).toHaveStyle({
      '--scroller-control-size': 'calc(5rem * var(--mantine-scale))',
    });
  });

  it('does not render controls when withControls is false', () => {
    const { container } = render(
      <Scroller showStartControl showEndControl withControls={false}>
        test-children
      </Scroller>
    );
    expect(container.querySelectorAll('button')).toHaveLength(0);
  });

  it('respects the container role and restores presentation when it is omitted', () => {
    const { rerender } = render(<Scroller {...defaultProps} />);
    const container = screen.getByRole('presentation');

    rerender(
      <Scroller
        {...defaultProps}
        attributes={{ container: { role: 'region', 'aria-label': 'Ports', tabIndex: 0 } }}
      />
    );
    expect(screen.getByRole('region', { name: 'Ports' })).toBe(container);
    expect(container).toHaveAttribute('tabindex', '0');

    rerender(<Scroller {...defaultProps} attributes={{ container: { role: undefined } }} />);
    expect(container).toHaveAttribute('role', 'presentation');
    expect(container).not.toHaveAttribute('tabindex');
  });

  it('applies startControlProps to start control', () => {
    render(
      <Scroller
        {...defaultProps}
        showStartControl
        startControlProps={{ 'aria-label': 'Custom start label' }}
      />
    );
    expect(screen.getByLabelText('Custom start label')).toBeInTheDocument();
  });

  it('applies endControlProps to end control', () => {
    render(
      <Scroller
        {...defaultProps}
        showEndControl
        endControlProps={{ 'aria-label': 'Custom end label' }}
      />
    );
    expect(screen.getByLabelText('Custom end label')).toBeInTheDocument();
  });

  it('renders custom startControlIcon', () => {
    render(
      <Scroller
        {...defaultProps}
        showStartControl
        startControlIcon={<span data-testid="custom-start-icon" />}
      />
    );
    expect(screen.getByTestId('custom-start-icon')).toBeInTheDocument();
  });

  it('renders custom endControlIcon', () => {
    render(
      <Scroller
        {...defaultProps}
        showEndControl
        endControlIcon={<span data-testid="custom-end-icon" />}
      />
    );
    expect(screen.getByTestId('custom-end-icon')).toBeInTheDocument();
  });

  it('sets data-position attribute on controls', () => {
    render(<Scroller {...defaultProps} showStartControl showEndControl />);
    expect(screen.getByLabelText('Scroll left')).toHaveAttribute('data-position', 'start');
    expect(screen.getByLabelText('Scroll right')).toHaveAttribute('data-position', 'end');
  });

  it('hides controls that cannot scroll from keyboard and assistive technologies', () => {
    const { container } = render(<Scroller {...defaultProps} />);
    const [start, end] = Array.from(container.querySelectorAll('button'));
    [start, end].forEach((control) => {
      expect(control).toHaveAttribute('data-hidden');
      expect(control).toHaveAttribute('aria-hidden', 'true');
      expect(control).toHaveAttribute('tabindex', '-1');
    });
  });

  it('exposes controls when showStartControl and showEndControl are set', () => {
    const { rerender } = render(<Scroller {...defaultProps} showStartControl />);
    expect(screen.getByRole('button', { name: 'Scroll left' })).not.toHaveAttribute('data-hidden');
    expect(screen.getByRole('button', { name: 'Scroll left' })).toHaveAttribute('tabindex', '0');
    expect(screen.queryByRole('button', { name: 'Scroll right' })).not.toBeInTheDocument();

    rerender(<Scroller {...defaultProps} showEndControl />);
    expect(screen.getByRole('button', { name: 'Scroll right' })).toHaveAttribute('tabindex', '0');
    expect(screen.queryByRole('button', { name: 'Scroll left' })).not.toBeInTheDocument();
  });

  it('exposes the unavailable pinned direction without removing the focused control', async () => {
    const { container } = render(<Scroller {...defaultProps} showStartControl showEndControl />);
    const viewport = container.querySelector<HTMLElement>('.mantine-Scroller-container')!;
    Object.defineProperties(viewport, {
      clientWidth: { value: 100 },
      scrollWidth: { value: 300 },
    });
    fireEvent.scroll(viewport);

    const start = screen.getByRole('button', { name: 'Scroll left' });
    const end = screen.getByRole('button', { name: 'Scroll right' });
    await userEvent.tab();
    expect(start).toHaveFocus();
    expect(start).toHaveAttribute('aria-disabled', 'true');
    expect(end).not.toHaveAttribute('aria-disabled');

    await userEvent.tab();
    expect(end).toHaveFocus();
    viewport.scrollLeft = 200;
    fireEvent.scroll(viewport);
    expect(start).not.toHaveAttribute('aria-disabled');
    expect(end).toHaveAttribute('aria-disabled', 'true');
    expect(end).toHaveFocus();

    viewport.scrollLeft = 100;
    fireEvent.scroll(viewport);
    expect(start).not.toHaveAttribute('aria-disabled');
    expect(end).not.toHaveAttribute('aria-disabled');
  });

  it('preserves caller availability and actions on pinned controls', async () => {
    const onClick = jest.fn();
    render(
      <Scroller
        {...defaultProps}
        showStartControl
        showEndControl
        startControlProps={{ onClick }}
        endControlProps={{ 'aria-disabled': false }}
      />
    );
    expect(screen.getByRole('button', { name: 'Scroll left' })).not.toHaveAttribute(
      'aria-disabled'
    );
    expect(screen.getByRole('button', { name: 'Scroll right' })).toHaveAttribute(
      'aria-disabled',
      'false'
    );
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('keeps independent native button actions available at the scroll limit', () => {
    const endControlProps = {
      'aria-label': 'Actions',
      command: '--details',
      commandfor: 'details',
    };
    render(
      <Scroller
        showStartControl
        showEndControl
        startControlProps={{ popoverTarget: 'details' }}
        endControlProps={endControlProps}
      >
        <div id="details" popover="auto" />
      </Scroller>
    );
    expect(screen.getByRole('button', { name: 'Scroll left' })).not.toHaveAttribute(
      'aria-disabled'
    );
    expect(screen.getByRole('button', { name: 'Actions' })).not.toHaveAttribute('aria-disabled');
  });

  it('respects independent native actions supplied through the button theme', () => {
    render(<Scroller {...defaultProps} showStartControl />, {
      components: { UnstyledButton: { defaultProps: { type: 'submit' } } },
    });
    const button = screen.getByRole('button', { name: 'Scroll left' });
    expect(button).toHaveAttribute('type', 'submit');
    expect(button).not.toHaveAttribute('aria-disabled');
  });

  it('moves focus to the other control when the focused control is hidden', () => {
    const { rerender } = render(<Scroller {...defaultProps} showStartControl showEndControl />);
    const end = screen.getByLabelText('Scroll right');
    act(() => end.focus());

    rerender(<Scroller {...defaultProps} showStartControl />);
    expect(screen.getByLabelText('Scroll left')).toHaveFocus();

    rerender(<Scroller {...defaultProps} />);
    expect(document.body).toHaveFocus();
  });

  it('returns to the content button when closing a preview hides the last control', async () => {
    function Preview() {
      const [opened, setOpened] = useState(false);
      return (
        <Scroller
          showEndControl={opened}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              setOpened(false);
            }
          }}
        >
          <button type="button" aria-expanded={opened} onClick={() => setOpened(!opened)}>
            Details
          </button>
          {opened && <span>Rain at noon</span>}
        </Scroller>
      );
    }

    render(
      <>
        <Preview />
        <input aria-label="After" />
      </>
    );
    const details = screen.getByRole('button', { name: 'Details' });
    await userEvent.tab();
    expect(details).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Scroll right' })).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('button', { name: 'Scroll right' })).not.toBeInTheDocument();
    expect(details).toHaveAttribute('aria-expanded', 'false');
    expect(details).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('textbox', { name: 'After' })).toHaveFocus();
  });

  it('moves focus to the surviving control inside a shadow root', () => {
    const host = document.body.appendChild(document.createElement('div'));
    const shadow = host.attachShadow({ mode: 'closed' });
    const view = (showEndControl: boolean) =>
      createPortal(
        <Scroller {...defaultProps} showStartControl showEndControl={showEndControl} />,
        shadow
      );

    try {
      const { rerender } = render(view(true));
      const end = shadow.querySelector<HTMLButtonElement>('[data-position="end"]')!;
      act(() => end.focus());
      expect(shadow.activeElement).toBe(end);
      rerender(view(false));
      expect(shadow.activeElement).toBe(shadow.querySelector('[data-position="start"]'));
    } finally {
      host.remove();
    }
  });

  it('returns to the origin if the other visible control cannot receive focus', async () => {
    const view = (showEndControl: boolean) => (
      <Scroller
        showStartControl
        startControlProps={{ disabled: true }}
        showEndControl={showEndControl}
      >
        <button type="button">Details</button>
      </Scroller>
    );
    const { rerender } = render(view(true));
    await userEvent.tab();
    const origin = screen.getByRole('button', { name: 'Details' });
    expect(origin).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Scroll right' })).toHaveFocus();
    rerender(view(false));
    expect(origin).toHaveFocus();
  });

  it('does not return to a previous keyboard target after a pointer click', async () => {
    const onClick = jest.fn();
    const content = <button type="button">Details</button>;
    const { rerender } = render(
      <Scroller showEndControl endControlProps={{ onClick }}>
        {content}
      </Scroller>
    );
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Details' })).toHaveFocus();
    const control = screen.getByRole('button', { name: 'Scroll right' });
    await userEvent.click(control);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(control).toHaveFocus();

    rerender(<Scroller>{content}</Scroller>);
    expect(document.body).toHaveFocus();
  });

  it('remembers the origin when switching to Tab on a pointer-focused button', async () => {
    const content = <button type="button">Details</button>;
    const { rerender } = render(<Scroller showEndControl>{content}</Scroller>);
    const origin = screen.getByRole('button', { name: 'Details' });
    await userEvent.tab();
    await userEvent.click(origin);
    expect(origin).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Scroll right' })).toHaveFocus();
    rerender(<Scroller>{content}</Scroller>);
    expect(origin).toHaveFocus();
  });

  it('returns to a clicked disclosure when the browser tabs past it without focusing it', () => {
    const content = <button type="button">Details</button>;
    const { rerender } = render(<Scroller showEndControl>{content}</Scroller>);
    const origin = screen.getByRole('button', { name: 'Details' });
    fireEvent.click(origin, { detail: 1 });
    expect(document.body).toHaveFocus();
    const end = screen.getByRole('button', { name: 'Scroll right' });
    fireEvent.keyDown(document.body, { key: 'Tab' });
    act(() => end.focus());
    rerender(<Scroller>{content}</Scroller>);
    expect(origin).toHaveFocus();
  });

  it('forgets a clicked disclosure when the user moves to a different region first', () => {
    const view = (showEndControl: boolean) => (
      <>
        <Scroller showEndControl={showEndControl}>
          <button type="button">Details</button>
        </Scroller>
        <input aria-label="After" />
      </>
    );
    const { rerender } = render(view(true));
    fireEvent.click(screen.getByRole('button', { name: 'Details' }), { detail: 1 });
    act(() => screen.getByRole('textbox').focus());
    act(() => screen.getByRole('button', { name: 'Scroll right' }).focus());
    rerender(view(false));
    expect(document.body).toHaveFocus();
  });

  it('labels controls by their physical direction in RTL', () => {
    render(
      <Scroller {...defaultProps} style={{ direction: 'rtl' }} showStartControl showEndControl />
    );
    expect(screen.getByLabelText('Scroll right')).toHaveAttribute('data-position', 'start');
    expect(screen.getByLabelText('Scroll left')).toHaveAttribute('data-position', 'end');
  });

  it('keeps RTL labels overridable with control props', () => {
    render(
      <Scroller
        {...defaultProps}
        style={{ direction: 'rtl' }}
        showStartControl
        startControlProps={{ 'aria-label': 'Previous' }}
      />
    );
    expect(screen.getByLabelText('Previous')).toHaveAttribute('data-position', 'start');
  });

  it('scrolls keyboard-focused content out from under the controls', async () => {
    const scrollBy = jest.fn();
    const originalScrollBy = HTMLElement.prototype.scrollBy;
    HTMLElement.prototype.scrollBy = scrollBy;

    try {
      const { container } = render(
        <Scroller showStartControl showEndControl>
          <button type="button">First</button>
          <button type="button">Last</button>
        </Scroller>
      );
      const viewport = container.querySelector<HTMLDivElement>('.mantine-Scroller-container')!;
      const [first, last] = screen.getAllByRole('button', { name: /First|Last/ });
      container
        .querySelectorAll<HTMLButtonElement>('.mantine-Scroller-control')
        .forEach((control) => {
          Object.defineProperty(control, 'offsetWidth', { value: 50, configurable: true });
        });
      viewport.getBoundingClientRect = () => ({ left: 0, right: 500 }) as DOMRect;
      first.getBoundingClientRect = () => ({ left: 20, right: 100 }) as DOMRect;
      last.getBoundingClientRect = () => ({ left: 440, right: 520 }) as DOMRect;

      await userEvent.tab();
      await userEvent.tab();
      expect(first).toHaveFocus();
      expect(scrollBy).toHaveBeenLastCalledWith({ left: -30 });

      await userEvent.tab();
      expect(last).toHaveFocus();
      expect(scrollBy).toHaveBeenLastCalledWith({ left: 70 });
    } finally {
      HTMLElement.prototype.scrollBy = originalScrollBy;
    }
  });

  it('sets data-dragging while the content is dragged', () => {
    const { container } = render(<Scroller {...defaultProps} />);
    const viewport = container.querySelector('.mantine-Scroller-container')!;
    expect(viewport).toHaveAttribute('data-draggable');
    expect(viewport).not.toHaveAttribute('data-dragging');

    fireEvent.mouseDown(viewport);
    expect(viewport).toHaveAttribute('data-dragging');

    fireEvent.mouseUp(viewport);
    expect(viewport).not.toHaveAttribute('data-dragging');
  });

  it('does not set drag attributes when draggable is false', () => {
    const { container } = render(<Scroller {...defaultProps} draggable={false} />);
    const viewport = container.querySelector('.mantine-Scroller-container')!;
    fireEvent.mouseDown(viewport);
    expect(viewport).not.toHaveAttribute('data-draggable');
    expect(viewport).not.toHaveAttribute('data-dragging');
  });

  it('updates controls when content width changes without resizing the container', () => {
    const originalResizeObserver = window.ResizeObserver;
    let notifyResize = (_target: Element) => {};

    window.ResizeObserver = class implements ResizeObserver {
      private targets = new Set<Element>();

      constructor(private callback: ResizeObserverCallback) {
        notifyResize = (target) => {
          if (this.targets.has(target)) {
            this.callback([], this);
          }
        };
      }

      observe(target: Element) {
        this.targets.add(target);
      }

      unobserve(target: Element) {
        this.targets.delete(target);
      }

      disconnect() {
        this.targets.clear();
      }
    };

    try {
      const { container } = render(<Scroller>Changing content</Scroller>);
      const viewport = container.querySelector('.mantine-Scroller-container') as HTMLElement;
      const content = container.querySelector('.mantine-Scroller-content') as HTMLElement;
      const endControl = screen.getByLabelText('Scroll right');

      Object.defineProperty(viewport, 'clientWidth', { value: 100 });
      Object.defineProperty(viewport, 'scrollWidth', { value: 100, writable: true });

      expect(endControl).toHaveAttribute('data-hidden');

      Object.defineProperty(viewport, 'scrollWidth', { value: 300, writable: true });
      act(() => notifyResize(content));
      expect(endControl).not.toHaveAttribute('data-hidden');

      Object.defineProperty(viewport, 'scrollWidth', { value: 100, writable: true });
      act(() => notifyResize(content));
      expect(endControl).toHaveAttribute('data-hidden');
    } finally {
      window.ResizeObserver = originalResizeObserver;
    }
  });
});
