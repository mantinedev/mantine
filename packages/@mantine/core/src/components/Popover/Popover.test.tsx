import { act, fireEvent, waitFor } from '@testing-library/react';
import { render, renderWithAct, screen, tests, userEvent } from '@mantine-tests/core';
import { Modal } from '../Modal';
import { Popover, PopoverProps, PopoverStylesNames } from './Popover';
import { PopoverContextMenu } from './PopoverContextMenu/PopoverContextMenu';
import { PopoverDropdown } from './PopoverDropdown/PopoverDropdown';
import { PopoverTarget } from './PopoverTarget/PopoverTarget';

const defaultProps: PopoverProps = {
  opened: true,
  withinPortal: false,
  withArrow: true,
  children: 'test-children',
};

function TestContainer(props: Partial<PopoverProps>) {
  return (
    <Popover transitionProps={{ duration: 0 }} withinPortal={false} {...props}>
      <Popover.Target>
        <button type="button">test-target</button>
      </Popover.Target>

      <Popover.Dropdown>
        <div>test-dropdown</div>
        <input aria-label="1" />
        <input aria-label="2" data-autofocus />
        <input aria-label="3" />
      </Popover.Dropdown>
    </Popover>
  );
}

describe('@mantine/core/Popover', () => {
  tests.axe([<TestContainer opened key="1" />, <TestContainer opened={false} key="2" />]);
  tests.itHasExtend({ component: Popover });
  tests.itRendersChildren({ component: Popover, props: defaultProps });
  tests.itSupportsStylesApi<PopoverProps, PopoverStylesNames>({
    component: TestContainer,
    props: defaultProps,
    selectors: ['dropdown', 'arrow'],
    providerName: 'Popover',
  });

  it('waits for click by default', async () => {
    const user = userEvent.setup();
    render(<TestContainer />);
    const target = screen.getByRole('button');
    await user.pointer({ target, keys: '[MouseLeft>]' });
    expect(screen.queryByText('test-dropdown')).not.toBeInTheDocument();
    await user.pointer('[/MouseLeft]');
    expect(screen.getByText('test-dropdown')).toBeInTheDocument();

    await user.click(target);
    expect(screen.queryAllByText('test-dropdown')).toHaveLength(0);
  });

  it('toggles on mouse press and preserves target events without toggling again on release', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const onClick = jest.fn();
    const onPointerDown = jest.fn();
    const onMouseDown = jest.fn();
    render(
      <Popover onChange={onChange} transitionProps={{ duration: 0 }}>
        <Popover.Target toggleOnPress>
          <button
            type="button"
            onClick={onClick}
            onPointerDown={onPointerDown}
            onMouseDown={onMouseDown}
          >
            <span>Toggle</span>
          </button>
        </Popover.Target>
        <Popover.Dropdown>Content</Popover.Dropdown>
      </Popover>
    );
    const target = screen.getByText('Toggle');
    await user.pointer({ target, keys: '[MouseLeft>]' });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(onClick).not.toHaveBeenCalled();
    expect(onPointerDown).toHaveBeenCalledTimes(1);
    expect(onMouseDown).toHaveBeenCalledTimes(1);
    await user.pointer('[/MouseLeft]');
    expect(onChange.mock.calls).toEqual([[true]]);
    expect(onClick).toHaveBeenCalledTimes(1);

    await user.pointer({ target, keys: '[MouseLeft>]' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.pointer('[/MouseLeft]');
    expect(onChange.mock.calls).toEqual([[true], [false]]);
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('preserves native text selection when an editable target toggles on press', async () => {
    const user = userEvent.setup();
    render(
      <Popover>
        <Popover.Target toggleOnPress>
          <input defaultValue="Edit me" />
        </Popover.Target>
        <Popover.Dropdown>Content</Popover.Dropdown>
      </Popover>
    );
    const target = screen.getByRole<HTMLInputElement>('textbox');
    await user.pointer({ target, offset: 2, keys: '[MouseLeft>]' });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(target.selectionStart).toBe(2);
    await user.pointer({ target, offset: 5 });
    await user.pointer('[/MouseLeft]');
    expect(target.selectionEnd).toBe(5);
  });

  it('requests controlled changes on press, touch tap and keyboard activation', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(
      <Popover opened={false} onChange={onChange}>
        <Popover.Target toggleOnPress>
          <button type="button">Toggle</button>
        </Popover.Target>
        <Popover.Dropdown>Content</Popover.Dropdown>
      </Popover>
    );
    const target = screen.getByRole('button');
    await user.pointer({ target, keys: '[MouseLeft>]' });
    expect(onChange.mock.calls).toEqual([[true]]);
    await user.pointer('[/MouseLeft]');
    expect(target).toHaveAttribute('aria-expanded', 'false');
    await user.pointer({ target, keys: '[TouchA>]' });
    expect(onChange).toHaveBeenCalledTimes(1);
    await user.pointer('[/TouchA]');
    expect(onChange).toHaveBeenCalledTimes(2);
    target.focus();
    await user.keyboard('{Enter} ');
    expect(onChange.mock.calls).toEqual([[true], [true], [true], [true]]);
  });

  it('respects preventDefault on pointer down without dropping the click handler', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const onClick = jest.fn();
    render(
      <Popover onChange={onChange}>
        <Popover.Target toggleOnPress>
          <button type="button" onPointerDown={(event) => event.preventDefault()} onClick={onClick}>
            Canceled
          </button>
        </Popover.Target>
        <Popover.Dropdown>Content</Popover.Dropdown>
      </Popover>
    );
    await user.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('ignores secondary buttons and disabled targets with toggleOnPress', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const target = (disabled: boolean) => (
      <Popover onChange={onChange}>
        <Popover.Target toggleOnPress>
          <button type="button" aria-disabled={disabled}>
            Toggle
          </button>
        </Popover.Target>
        <Popover.Dropdown>Content</Popover.Dropdown>
      </Popover>
    );
    const { rerender } = render(target(false));
    await user.pointer({ target: screen.getByRole('button'), keys: '[MouseRight][MouseMiddle]' });
    rerender(target(true));
    await user.click(screen.getByRole('button'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('correctly handles defaultOpened prop', () => {
    render(<TestContainer defaultOpened />);
    expect(screen.getByText('test-dropdown')).toBeInTheDocument();
  });

  it('does not expose a disabled dropdown as expanded when opened', async () => {
    const { rerender } = await renderWithAct(<TestContainer opened disabled />);
    const target = screen.getByRole('button');
    expect(target).toHaveAttribute('aria-expanded', 'false');
    expect(target).not.toHaveAttribute('aria-controls');

    rerender(<TestContainer opened />);
    expect(target).toHaveAttribute('aria-expanded', 'true');
    expect(target).toHaveAttribute('aria-controls', screen.getByRole('dialog').id);
  });

  it('keeps the mounted dropdown hidden at its initial position until it is positioned', async () => {
    render(<TestContainer keepMounted keepMountedMode="display-none" width="target" />);
    const target = screen.getByRole('button', { name: 'test-target' });
    const dropdown = screen.getByRole('dialog', { hidden: true });
    const targetRect = jest
      .spyOn(target, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(80, 300, 160, 30));

    await act(() => Promise.resolve());
    expect(dropdown).toHaveStyle({ display: 'none' });

    fireEvent.click(target);
    const initialStyles = {
      left: dropdown.style.left,
      top: dropdown.style.top,
      visibility: dropdown.style.visibility,
    };

    await waitFor(() => {
      expect(dropdown).toBeVisible();
      expect(dropdown.style.left).not.toBe('0px');
    });
    expect(initialStyles).toEqual({ left: '0px', top: '0px', visibility: 'hidden' });
    targetRect.mockRestore();
  });

  it('shows a mounted dropdown when its target scrolls into view after opening', async () => {
    try {
      jest.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(768);
      jest.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(1024);
      render(
        <TestContainer keepMounted keepMountedMode="display-none" width="target" />,
        undefined,
        { env: 'default' }
      );
      const target = screen.getByRole('button');
      const dropdown = screen.getByRole('dialog', { hidden: true });
      const rect = jest
        .spyOn(target, 'getBoundingClientRect')
        .mockReturnValue(new DOMRect(80, 900, 160, 30));

      await userEvent.click(target);
      expect(target).toHaveAttribute('aria-expanded', 'true');
      expect(dropdown).toHaveStyle({ display: 'none' });

      rect.mockReturnValue(new DOMRect(80, 738, 160, 30));
      await act(async () => {
        fireEvent.scroll(window);
      });
      expect(dropdown).toBeVisible();
      expect(dropdown.style.left).not.toBe('0px');
    } finally {
      jest.restoreAllMocks();
    }
  });

  it('calls onOpen and onClose functions when dropdown state changes', async () => {
    const onOpen = jest.fn();
    const onClose = jest.fn();
    render(<TestContainer onOpen={onOpen} onClose={onClose} />);

    await userEvent.click(screen.getByRole('button'));
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(0);

    await userEvent.click(screen.getByRole('button'));
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('supports controlled mode', async () => {
    const spy = jest.fn();
    render(<TestContainer opened onChange={spy} />);

    await userEvent.click(screen.getByRole('button'));
    expect(spy).toHaveBeenCalledTimes(0);

    await userEvent.type(screen.getByRole('dialog'), '{Escape}');
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenLastCalledWith(false);

    await userEvent.click(document.body);
    expect(spy).toHaveBeenCalledTimes(2);
    expect(spy).toHaveBeenLastCalledWith(false);
  });

  it('correctly handles closeOnClickOutside={false}', async () => {
    const spy = jest.fn();
    render(<TestContainer defaultOpened closeOnClickOutside={false} onClose={spy} />);
    await userEvent.click(document.body);
    expect(spy).not.toHaveBeenCalled();
  });

  it('correctly handles closeOnClickOutside={true}', async () => {
    const spy = jest.fn();
    render(<TestContainer defaultOpened closeOnClickOutside onClose={spy} />);
    await userEvent.click(document.body);
    expect(spy).toHaveBeenCalled();
  });

  it('closes when an iframe outside of the popover receives focus', async () => {
    const spy = jest.fn();
    render(
      <>
        <TestContainer defaultOpened onClose={spy} />
        <iframe title="outside-frame" />
      </>
    );

    await act(async () => {
      screen.getByTitle('outside-frame').focus();
      window.dispatchEvent(new FocusEvent('blur'));
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('correctly handles closeOnEscape={false}', async () => {
    const spy = jest.fn();
    render(<TestContainer defaultOpened closeOnEscape={false} onClose={spy} />);
    await userEvent.type(screen.getByRole('dialog'), '{Escape}');
    expect(spy).not.toHaveBeenCalled();
  });

  it('correctly handles closeOnEscape={true}', async () => {
    const spy = jest.fn();
    render(<TestContainer defaultOpened closeOnEscape onClose={spy} />);
    await userEvent.type(screen.getByRole('dialog'), '{Escape}');
    expect(spy).toHaveBeenCalled();
  });

  it.each([true, false])(
    'dismisses only the focused dropdown inside a modal (withinPortal=%s)',
    async (withinPortal) => {
      const onClose = jest.fn();
      await renderWithAct(
        <Modal opened onClose={onClose} title="Editor">
          <TestContainer defaultOpened withinPortal={withinPortal} />
        </Modal>
      );
      await userEvent.click(screen.getByRole('textbox', { name: '1' }));
      await userEvent.keyboard('{Escape}');
      expect(screen.queryByText('test-dropdown')).not.toBeInTheDocument();
      expect(onClose).not.toHaveBeenCalled();

      await userEvent.click(screen.getByRole('heading', { name: 'Editor' }));
      await userEvent.keyboard('{Escape}');
      expect(onClose).toHaveBeenCalledTimes(1);
    }
  );

  it('returns focus to the trigger if Escape blurs the focused input', async () => {
    render(
      <Popover returnFocus>
        <Popover.Target>
          <button type="button">Open</button>
        </Popover.Target>
        <Popover.Dropdown>
          <input onKeyDown={(event) => event.currentTarget.blur()} />
        </Popover.Dropdown>
      </Popover>
    );
    const trigger = screen.getByRole('button');
    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole('textbox'));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('dismisses only the popover when its dropdown has aria-modal="true"', async () => {
    const onClose = jest.fn();
    await renderWithAct(
      <Modal opened onClose={onClose} title="Editor">
        <Popover defaultOpened trapFocus>
          <Popover.Target>
            <button type="button">Pick date</button>
          </Popover.Target>
          <Popover.Dropdown aria-modal="true">
            <button type="button">Today</button>
          </Popover.Dropdown>
        </Popover>
      </Modal>
    );

    await userEvent.click(screen.getByRole('button', { name: 'Today' }));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByText('Today')).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('dismisses the popover before its modal when Escape is pressed on the trigger', async () => {
    const onClose = jest.fn();
    await renderWithAct(
      <Modal opened onClose={onClose} title="Editor">
        <TestContainer />
      </Modal>
    );
    await userEvent.click(screen.getByRole('button', { name: 'test-target' }));
    expect(screen.getByText('test-dropdown')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByText('test-dropdown')).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it.each([true, false])(
    'does not dismiss a dropdown when Escape is pressed in its nested modal (withinPortal=%s)',
    async (withinPortal) => {
      const modalClose = jest.fn();
      const popoverClose = jest.fn();
      await renderWithAct(
        <Popover defaultOpened onClose={popoverClose} closeOnClickOutside={false}>
          <Popover.Target>
            <button type="button">Actions</button>
          </Popover.Target>
          <Popover.Dropdown>
            <Modal opened onClose={modalClose} title="Confirmation" withinPortal={withinPortal}>
              <input aria-label="Confirm name" />
            </Modal>
          </Popover.Dropdown>
        </Popover>
      );
      await userEvent.click(screen.getByRole('textbox', { name: 'Confirm name' }));
      await userEvent.keyboard('{Escape}');
      expect(modalClose).toHaveBeenCalledTimes(1);
      expect(popoverClose).not.toHaveBeenCalled();
    }
  );

  it('does not close when outside element stops propagation', async () => {
    const spy = jest.fn();
    render(
      <>
        <TestContainer defaultOpened onClose={spy} />
        <div
          role="presentation"
          data-testid="outside-target"
          onMouseDown={(event) => event.stopPropagation()}
        />
      </>
    );
    await userEvent.click(screen.getByTestId('outside-target'));
    expect(spy).not.toHaveBeenCalled();
  });

  it('closes when outside element stops propagation and clickOutsideCapture is set', async () => {
    const spy = jest.fn();
    render(
      <>
        <TestContainer defaultOpened clickOutsideCapture onClose={spy} />
        <div
          role="presentation"
          data-testid="outside-target"
          onMouseDown={(event) => event.stopPropagation()}
        />
      </>
    );
    await userEvent.click(screen.getByTestId('outside-target'));
    expect(spy).toHaveBeenCalled();
  });

  it('sets dropdown z-index based on zIndex prop', () => {
    render(<TestContainer defaultOpened zIndex={452} />);
    expect(screen.getByRole('dialog')).toHaveStyle({ zIndex: 452 });
  });

  it('correctly handles withArrow={true}', () => {
    const { container } = render(<TestContainer defaultOpened withArrow />);
    expect(container.querySelectorAll('.mantine-Popover-arrow')).toHaveLength(1);
  });

  it('correctly handles withArrow={false}', () => {
    const { container } = render(<TestContainer defaultOpened withArrow={false} />);
    expect(container.querySelectorAll('.mantine-Popover-arrow')).toHaveLength(0);
  });

  it('keeps the new dropdown width when a target measurement finishes after a width change', async () => {
    const { rerender } = render(<TestContainer opened width="target" />);
    await act(() => Promise.resolve());

    window.dispatchEvent(new Event('resize'));
    rerender(<TestContainer opened width="max-content" />);
    await act(() => Promise.resolve());

    expect(screen.getByRole('dialog')).toHaveStyle({ width: 'max-content' });
  });

  it('updates dropdown placement when position prop changes while opened', async () => {
    const offsetHeight = jest
      .spyOn(HTMLElement.prototype, 'offsetHeight', 'get')
      .mockReturnValue(100);
    const offsetWidth = jest
      .spyOn(HTMLElement.prototype, 'offsetWidth', 'get')
      .mockReturnValue(100);

    const { rerender } = render(<TestContainer opened position="bottom" />);
    await act(() => Promise.resolve());
    expect(screen.getByRole('dialog')).toHaveAttribute('data-position', 'bottom');

    rerender(<TestContainer opened position="top-end" />);
    await act(() => Promise.resolve());
    expect(screen.getByRole('dialog')).toHaveAttribute('data-position', 'top-end');

    offsetHeight.mockRestore();
    offsetWidth.mockRestore();
  });

  it('calls onDismiss on Escape and outside click', async () => {
    const onDismiss = jest.fn();
    render(
      <>
        <TestContainer defaultOpened onDismiss={onDismiss} />
        <button type="button">outside</button>
      </>
    );

    await userEvent.click(screen.getByRole('button', { name: 'outside' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('test-dropdown')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'test-target' }));
    await userEvent.type(screen.getByRole('textbox', { name: '1' }), '{Escape}');
    expect(onDismiss).toHaveBeenCalledTimes(2);
    expect(screen.queryByText('test-dropdown')).not.toBeInTheDocument();
  });

  it('does not call onDismiss on outside click while closed', async () => {
    const onDismiss = jest.fn();
    render(
      <>
        <TestContainer onDismiss={onDismiss} />
        <button type="button">outside</button>
      </>
    );

    await userEvent.click(screen.getByRole('button', { name: 'outside' }));
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it('returns focus to the target when the dropdown closes', async () => {
    const { rerender } = render(<TestContainer opened={false} trapFocus returnFocus />);
    const target = screen.getByRole('button', { name: 'test-target' });
    act(() => target.focus());

    rerender(<TestContainer opened trapFocus returnFocus />);
    await waitFor(() => expect(screen.getByRole('textbox', { name: '2' })).toHaveFocus());

    rerender(<TestContainer opened={false} trapFocus returnFocus />);
    await waitFor(() => expect(target).toHaveFocus());
  });

  it.each([true, false])(
    'returns focus to the outer target on nested Escape (click focuses target: %s)',
    async (focusOnClick) => {
      render(
        <Popover withinPortal={false} transitionProps={{ duration: 0 }} returnFocus>
          <Popover.Target>
            <button type="button">Document</button>
          </Popover.Target>
          <Popover.Dropdown>
            <Popover withinPortal={false} transitionProps={{ duration: 0 }} escapeKeyBubbles>
              <Popover.Target>
                <button type="button">Share</button>
              </Popover.Target>
              <Popover.Dropdown>
                <button type="button">Email</button>
              </Popover.Dropdown>
            </Popover>
          </Popover.Dropdown>
        </Popover>
      );
      const target = screen.getByRole('button', { name: 'Document' });
      if (focusOnClick) {
        await userEvent.click(target);
      } else {
        fireEvent.click(target);
      }
      await userEvent.click(screen.getByRole('button', { name: 'Share' }));
      await userEvent.tab();
      expect(screen.getByRole('button', { name: 'Email' })).toHaveFocus();

      await userEvent.keyboard('{Escape}');
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(target).toHaveFocus();
    }
  );

  it('keeps dropdown side locked when its content grows after opening', async () => {
    let dropdownHeight = 100;
    const offsetHeight = jest
      .spyOn(HTMLElement.prototype, 'offsetHeight', 'get')
      .mockImplementation(() => dropdownHeight);
    const offsetWidth = jest
      .spyOn(HTMLElement.prototype, 'offsetWidth', 'get')
      .mockReturnValue(200);
    const clientHeight = jest
      .spyOn(document.documentElement, 'clientHeight', 'get')
      .mockReturnValue(768);
    const clientWidth = jest
      .spyOn(document.documentElement, 'clientWidth', 'get')
      .mockReturnValue(1024);
    const wait = () => act(() => new Promise((resolve) => setTimeout(resolve, 100)));

    render(<TestContainer position="bottom" transitionProps={{ duration: 10 }} />, undefined, {
      env: 'default',
    });

    const target = screen.getByRole('button', { name: 'test-target' });
    const targetRect = jest.spyOn(target, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 500,
      top: 500,
      left: 0,
      right: 200,
      bottom: 530,
      width: 200,
      height: 30,
      toJSON: () => ({}),
    } as DOMRect);

    await userEvent.click(target);
    await wait();
    expect(screen.getByRole('dialog')).toHaveAttribute('data-position', 'bottom');

    dropdownHeight = 300;
    await act(async () => {
      window.dispatchEvent(new Event('resize'));
    });
    await wait();
    expect(screen.getByRole('dialog')).toHaveAttribute('data-position', 'bottom');

    targetRect.mockRestore();
    clientWidth.mockRestore();
    clientHeight.mockRestore();
    offsetWidth.mockRestore();
    offsetHeight.mockRestore();
  });

  it('removes overlay without delay when transition duration is 0', async () => {
    const { container, rerender } = render(<TestContainer opened withOverlay />, undefined, {
      env: 'default',
    });
    await act(() => Promise.resolve());
    expect(container.querySelector('.mantine-Popover-overlay')).toBeInTheDocument();

    rerender(
      <>
        <TestContainer opened={false} withOverlay />
      </>
    );
    await act(() => Promise.resolve());
    expect(container.querySelector('.mantine-Popover-overlay')).not.toBeInTheDocument();
  });

  it('exposes PopoverTarget and PopoverDropdown as static properties', () => {
    expect(Popover.Dropdown).toBe(PopoverDropdown);
    expect(Popover.Target).toBe(PopoverTarget);
    expect(Popover.ContextMenu).toBe(PopoverContextMenu);
  });

  describe('Popover.ContextMenu', () => {
    function ContextMenuContainer({ disabled }: { disabled?: boolean } = {}) {
      return (
        <Popover transitionProps={{ duration: 0 }} withinPortal={false}>
          <Popover.ContextMenu disabled={disabled}>
            <div data-testid="context-area">Right-click me</div>
          </Popover.ContextMenu>
          <Popover.Dropdown>
            <div>test-context-dropdown</div>
          </Popover.Dropdown>
        </Popover>
      );
    }

    it('opens the popover on contextmenu event', () => {
      render(<ContextMenuContainer />);
      expect(screen.queryByText('test-context-dropdown')).not.toBeInTheDocument();

      fireEvent.contextMenu(screen.getByTestId('context-area'), { clientX: 100, clientY: 200 });

      expect(screen.getByText('test-context-dropdown')).toBeInTheDocument();
    });

    it('prevents default browser context menu', () => {
      render(<ContextMenuContainer />);
      const target = screen.getByTestId('context-area');
      const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
      fireEvent(target, event);
      expect(event.defaultPrevented).toBe(true);
    });

    it('does not open and does not prevent default when disabled', () => {
      render(<ContextMenuContainer disabled />);
      const target = screen.getByTestId('context-area');
      const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
      fireEvent(target, event);
      expect(event.defaultPrevented).toBe(false);
      expect(screen.queryByText('test-context-dropdown')).not.toBeInTheDocument();
    });

    it('preserves custom onContextMenu handler on the wrapped child', () => {
      const handler = jest.fn();
      render(
        <Popover transitionProps={{ duration: 0 }} withinPortal={false}>
          <Popover.ContextMenu>
            <div data-testid="context-area" onContextMenu={handler}>
              Right-click me
            </div>
          </Popover.ContextMenu>
          <Popover.Dropdown>
            <div>test-context-dropdown</div>
          </Popover.Dropdown>
        </Popover>
      );

      fireEvent.contextMenu(screen.getByTestId('context-area'), { clientX: 10, clientY: 10 });
      expect(handler).toHaveBeenCalledTimes(1);
      expect(screen.getByText('test-context-dropdown')).toBeInTheDocument();
    });

    it('sets data-expanded on the wrapped child when popover is open', () => {
      render(<ContextMenuContainer />);
      const area = screen.getByTestId('context-area');
      expect(area).not.toHaveAttribute('data-expanded');

      fireEvent.contextMenu(area, { clientX: 10, clientY: 10 });

      expect(screen.getByTestId('context-area')).toHaveAttribute('data-expanded', 'true');
    });

    it('connects the wrapped child with the dropdown', () => {
      render(<ContextMenuContainer />);
      const area = screen.getByTestId('context-area');
      expect(area).toHaveAttribute('aria-haspopup', 'dialog');
      expect(area).toHaveAttribute('aria-expanded', 'false');
      expect(area).not.toHaveAttribute('aria-controls');

      fireEvent.contextMenu(area, { clientX: 10, clientY: 10 });

      const dropdown = screen.getByRole('dialog');
      expect(area).toHaveAttribute('aria-expanded', 'true');
      expect(area).toHaveAttribute('aria-controls', dropdown.id);
      expect(dropdown).toHaveAttribute('aria-labelledby', area.id);
    });

    it('does not intercept right-click when parent Popover is disabled', () => {
      render(
        <Popover transitionProps={{ duration: 0 }} withinPortal={false} disabled>
          <Popover.ContextMenu>
            <div data-testid="context-area">Right-click me</div>
          </Popover.ContextMenu>
          <Popover.Dropdown>
            <div>test-context-dropdown</div>
          </Popover.Dropdown>
        </Popover>
      );
      const target = screen.getByTestId('context-area');
      const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
      fireEvent(target, event);
      expect(event.defaultPrevented).toBe(false);
      expect(screen.queryByText('test-context-dropdown')).not.toBeInTheDocument();
    });

    it('does not toggle closed when right-clicked again while open', () => {
      render(<ContextMenuContainer />);
      const area = screen.getByTestId('context-area');

      fireEvent.contextMenu(area, { clientX: 10, clientY: 10 });
      expect(screen.getByText('test-context-dropdown')).toBeInTheDocument();

      fireEvent.contextMenu(area, { clientX: 50, clientY: 50 });
      expect(screen.getByText('test-context-dropdown')).toBeInTheDocument();
    });

    it('closes the popover when the trigger is left-clicked while open', async () => {
      render(<ContextMenuContainer />);
      const area = screen.getByTestId('context-area');

      fireEvent.contextMenu(area, { clientX: 10, clientY: 10 });
      expect(screen.getByText('test-context-dropdown')).toBeInTheDocument();

      await userEvent.click(area);
      expect(screen.queryByText('test-context-dropdown')).not.toBeInTheDocument();
    });

    it('does not close the popover on the mousedown that precedes a right-click', () => {
      render(<ContextMenuContainer />);
      const area = screen.getByTestId('context-area');

      fireEvent.contextMenu(area, { clientX: 10, clientY: 10 });
      expect(screen.getByText('test-context-dropdown')).toBeInTheDocument();

      fireEvent.mouseDown(area, { button: 2, clientX: 50, clientY: 50 });
      expect(screen.getByText('test-context-dropdown')).toBeInTheDocument();

      fireEvent.contextMenu(area, { clientX: 50, clientY: 50 });
      expect(screen.getByText('test-context-dropdown')).toBeInTheDocument();
    });
  });

  describe('Popover.ContextMenu touch support', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    function TouchContainer({
      disabled,
      longPressDelay,
    }: {
      disabled?: boolean;
      longPressDelay?: number;
    } = {}) {
      return (
        <Popover transitionProps={{ duration: 0 }} withinPortal={false}>
          <Popover.ContextMenu disabled={disabled} longPressDelay={longPressDelay}>
            <div data-testid="context-area">Long-press me</div>
          </Popover.ContextMenu>
          <Popover.Dropdown>
            <div>test-context-dropdown</div>
          </Popover.Dropdown>
        </Popover>
      );
    }

    it('opens the popover on touch long-press', async () => {
      render(<TouchContainer />);
      const area = screen.getByTestId('context-area');

      fireEvent.touchStart(area, { touches: [{ clientX: 30, clientY: 40 }] });
      expect(screen.queryByText('test-context-dropdown')).not.toBeInTheDocument();

      await act(async () => {
        jest.advanceTimersByTime(500);
      });

      expect(screen.getByText('test-context-dropdown')).toBeInTheDocument();
    });

    it('does not open on a short tap', async () => {
      render(<TouchContainer />);
      const area = screen.getByTestId('context-area');

      fireEvent.touchStart(area, { touches: [{ clientX: 30, clientY: 40 }] });
      await act(async () => {
        jest.advanceTimersByTime(200);
      });
      fireEvent.touchEnd(area, { changedTouches: [{ clientX: 30, clientY: 40 }] });
      await act(async () => {
        jest.advanceTimersByTime(500);
      });

      expect(screen.queryByText('test-context-dropdown')).not.toBeInTheDocument();
    });

    it('does not open via touch when disabled', async () => {
      render(<TouchContainer disabled />);
      const area = screen.getByTestId('context-area');

      fireEvent.touchStart(area, { touches: [{ clientX: 30, clientY: 40 }] });
      await act(async () => {
        jest.advanceTimersByTime(500);
      });

      expect(screen.queryByText('test-context-dropdown')).not.toBeInTheDocument();
    });

    it('respects a custom longPressDelay', async () => {
      render(<TouchContainer longPressDelay={1000} />);
      const area = screen.getByTestId('context-area');

      fireEvent.touchStart(area, { touches: [{ clientX: 0, clientY: 0 }] });
      await act(async () => {
        jest.advanceTimersByTime(500);
      });
      expect(screen.queryByText('test-context-dropdown')).not.toBeInTheDocument();

      await act(async () => {
        jest.advanceTimersByTime(500);
      });
      expect(screen.getByText('test-context-dropdown')).toBeInTheDocument();
    });
  });
});
