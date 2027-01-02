import { act, render, waitFor } from '@testing-library/react';
import { useFocusTrap } from './use-focus-trap';

function Trap({
  active = true,
  ...others
}: React.ComponentPropsWithoutRef<'div'> & { active?: boolean }) {
  const ref = useFocusTrap(active);
  return <div ref={ref} {...others} />;
}

function Targets({
  target,
  active = true,
}: {
  target: 'first' | 'second' | 'none';
  active?: boolean;
}) {
  const ref = useFocusTrap(active);
  return (
    <>
      <button type="button">Outside</button>
      <div ref={target === 'first' ? ref : null}>
        <input aria-label="First inside" data-autofocus />
      </div>
      <div ref={target === 'second' ? ref : null}>
        <input aria-label="Second inside" data-autofocus />
      </div>
    </>
  );
}

const pressTab = (target: Element, init: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent('keydown', {
    key: 'Tab',
    bubbles: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
};

describe('@mantine/hooks/use-focus-trap', () => {
  it('allows an autofocus target without a tab index to delegate focus', async () => {
    const { getByLabelText } = render(
      <Trap>
        <input aria-label="First" />
        <div
          data-autofocus
          ref={(node) => {
            if (node) {
              node.focus = () => node.querySelector('input')?.focus();
            }
          }}
        >
          <input aria-label="Preferred" />
        </div>
      </Trap>
    );
    await waitFor(() => expect(getByLabelText('Preferred')).toHaveFocus());
  });

  it.each([false, true])(
    'skips inert content on initial focus (data-autofocus: %s)',
    async (autofocus) => {
      const { getByRole } = render(
        <Trap id="trap">
          <div inert>
            <button type="button" data-autofocus={autofocus || undefined}>
              Covered action
            </button>
          </div>
          <div role="slider" aria-label="Comparison" aria-valuenow={100} tabIndex={0} />
        </Trap>
      );

      const slider = getByRole('slider');
      await waitFor(() => expect(slider).toHaveFocus());
    }
  );

  it('allows focus inside a modal dialog that escapes an inert ancestor', async () => {
    const nativeClosest = Element.prototype.closest;
    const selector = jest.spyOn(Element.prototype, 'closest').mockImplementation(function (
      this: Element,
      selectors: string
    ) {
      return nativeClosest.call(this, selectors.replaceAll(':modal', '[data-test-modal]'));
    });

    try {
      const { getByLabelText } = render(
        <div inert>
          <dialog open data-test-modal>
            <Trap id="trap">
              <input aria-label="First" />
              <div inert>
                <input aria-label="Covered" data-autofocus />
              </div>
              <input aria-label="Preferred" data-autofocus />
            </Trap>
          </dialog>
        </div>
      );

      const preferred = getByLabelText('Preferred');
      const first = getByLabelText('First');
      await waitFor(() => expect(preferred).toHaveFocus());
      pressTab(preferred);
      expect(first).toHaveFocus();
      pressTab(first, { shiftKey: true });
      expect(preferred).toHaveFocus();
    } finally {
      selector.mockRestore();
    }
  });

  describe('initial focus', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    it('focuses the trap itself when it is focusable and has data-autofocus', () => {
      const { getByRole } = render(
        <Trap role="dialog" tabIndex={-1} data-autofocus>
          <input />
        </Trap>
      );
      act(() => jest.runOnlyPendingTimers());
      expect(getByRole('dialog')).toHaveFocus();
    });

    it('prefers tabbable children over a focusable trap by default', () => {
      const { getByRole } = render(
        <Trap tabIndex={-1}>
          <button type="button" tabIndex={-1}>
            Skip
          </button>
          <input />
        </Trap>
      );
      act(() => jest.runOnlyPendingTimers());
      expect(getByRole('textbox')).toHaveFocus();
    });

    it('focuses an SVG link when it is the first tabbable child', () => {
      const { getByLabelText } = render(
        <Trap>
          <svg>
            <a href="#harbor" aria-label="Harbor">
              <text>Harbor</text>
            </a>
          </svg>
          <button type="button">Next</button>
        </Trap>
      );
      act(() => jest.runOnlyPendingTimers());
      expect(getByLabelText('Harbor')).toHaveFocus();
    });

    it('respects descendant autofocus when the marked trap cannot receive focus', () => {
      const { getByRole } = render(
        <Trap data-autofocus>
          <button type="button">Skip</button>
          <input data-autofocus />
        </Trap>
      );
      act(() => jest.runOnlyPendingTimers());
      expect(getByRole('textbox')).toHaveFocus();
    });

    it('falls back to the first available field when autofocus targets are unavailable', () => {
      const { getByLabelText } = render(
        <Trap>
          <input disabled tabIndex={0} data-autofocus />
          <div hidden>
            <input data-autofocus />
          </div>
          <input hidden data-autofocus />
          <input aria-label="Reviewer" />
          <button type="button">Cancel</button>
        </Trap>
      );

      act(() => jest.runOnlyPendingTimers());
      expect(getByLabelText('Reviewer')).toHaveFocus();
    });

    it('tries the next marked target if the first one refuses focus', () => {
      const { getByLabelText } = render(
        <Trap>
          <button type="button">Close</button>
          <input aria-label="Unavailable" data-autofocus />
          <div tabIndex={-1} aria-label="Instructions" data-autofocus />
        </Trap>
      );
      getByLabelText('Unavailable').focus = jest.fn();
      act(() => jest.runOnlyPendingTimers());
      expect(getByLabelText('Instructions')).toHaveFocus();
    });

    it('does not reset focus after tabbing away from the initial target', () => {
      const { getByRole } = render(
        <Trap>
          <input data-autofocus />
          <button type="button">Next</button>
        </Trap>
      );
      const input = getByRole('textbox');
      input.addEventListener('focus', () => pressTab(input), { once: true });
      act(() => jest.runOnlyPendingTimers());

      expect(getByRole('button')).toHaveFocus();
    });

    it('preserves focus moved into the trap before initial focus runs', () => {
      const { getByRole } = render(
        <Trap>
          <input data-autofocus />
          <button type="button">Next</button>
        </Trap>
      );
      const button = getByRole('button');
      button.focus();
      act(() => jest.runOnlyPendingTimers());

      expect(button).toHaveFocus();
    });

    it('honors data-autofocus when focus was already inside the trap at activation', () => {
      const { getByRole, rerender } = render(
        <Trap active={false}>
          <button type="button">Edit</button>
        </Trap>
      );
      getByRole('button').focus();
      rerender(
        <Trap>
          <button type="button">Edit</button>
          <input data-autofocus />
        </Trap>
      );
      act(() => jest.runOnlyPendingTimers());

      expect(getByRole('textbox')).toHaveFocus();
    });

    it('does not focus a still-mounted trap after deactivation', () => {
      const { getByRole, rerender } = render(<Targets target="first" />);
      const outside = getByRole('button', { name: 'Outside' });
      const inside = getByRole('textbox', { name: 'First inside' });

      rerender(<Targets target="first" active={false} />);
      expect(getByRole('textbox', { name: 'First inside' })).toBe(inside);
      outside.focus();
      act(() => jest.runOnlyPendingTimers());

      expect(outside).toHaveFocus();
    });

    it('cancels pending focus when the ref moves to another node', () => {
      const { getByRole, rerender } = render(<Targets target="first" />);
      const outside = getByRole('button', { name: 'Outside' });
      outside.focus();
      const observeFocus = jest.fn();
      setTimeout(() => observeFocus(document.activeElement));

      rerender(<Targets target="second" />);
      act(() => jest.runOnlyPendingTimers());

      expect(observeFocus).toHaveBeenCalledWith(outside);
      expect(getByRole('textbox', { name: 'Second inside' })).toHaveFocus();
    });

    it('only uses the new activation when the same node is reactivated', () => {
      const { getByRole, rerender } = render(<Targets target="first" />);
      const outside = getByRole('button', { name: 'Outside' });
      const inside = getByRole('textbox', { name: 'First inside' });
      outside.focus();
      const observeFocus = jest.fn();
      setTimeout(() => observeFocus(document.activeElement));

      rerender(<Targets target="first" active={false} />);
      rerender(<Targets target="first" />);
      expect(getByRole('textbox', { name: 'First inside' })).toBe(inside);
      act(() => jest.runOnlyPendingTimers());

      expect(observeFocus).toHaveBeenCalledWith(outside);
      expect(inside).toHaveFocus();
    });

    it('does not attempt to focus a detached trap after unmount', () => {
      const { getByRole, unmount } = render(<Targets target="first" />);
      const inside = getByRole('textbox', { name: 'First inside' });
      const focus = jest.spyOn(inside, 'focus');

      unmount();
      act(() => jest.runOnlyPendingTimers());

      expect(focus).not.toHaveBeenCalled();
    });

    it('focuses an active trap when its ref is attached after mount', () => {
      const { getByRole, rerender } = render(<Targets target="none" />);
      rerender(<Targets target="first" />);
      act(() => jest.runOnlyPendingTimers());

      expect(getByRole('textbox', { name: 'First inside' })).toHaveFocus();
    });
  });

  it('moves focus between tabbable elements on Tab', () => {
    render(
      <Trap id="trap">
        <button type="button" id="first">
          first
        </button>
        <button type="button" id="second">
          second
        </button>
      </Trap>
    );

    const first = document.getElementById('first')!;
    const second = document.getElementById('second')!;
    first.focus();
    pressTab(first);
    expect(second).toHaveFocus();
    pressTab(second);
    expect(first).toHaveFocus();
  });

  it('does not move focus when the event default was already prevented', () => {
    render(
      <Trap id="trap">
        <button type="button" id="first">
          first
        </button>
        <button type="button" id="second">
          second
        </button>
      </Trap>
    );

    const first = document.getElementById('first')!;
    first.addEventListener('keydown', (event) => event.preventDefault());
    first.focus();
    pressTab(first);
    expect(first).toHaveFocus();
  });

  it('lets the innermost active trap handle Tab for nested traps', () => {
    render(
      <Trap id="outer">
        <button type="button" id="outer-button">
          outer
        </button>
        <Trap id="inner">
          <button type="button" id="inner-first">
            inner first
          </button>
          <button type="button" id="inner-last">
            inner last
          </button>
        </Trap>
      </Trap>
    );

    const innerFirst = document.getElementById('inner-first')!;
    const innerLast = document.getElementById('inner-last')!;
    innerLast.focus();
    pressTab(innerLast);
    expect(innerFirst).toHaveFocus();
    pressTab(innerFirst, { shiftKey: true });
    expect(innerLast).toHaveFocus();
  });

  it('does not handle Tab when inactive', () => {
    render(
      <Trap id="trap" active={false}>
        <button type="button" id="first">
          first
        </button>
        <button type="button" id="second">
          second
        </button>
      </Trap>
    );

    const first = document.getElementById('first')!;
    first.focus();
    const event = pressTab(first);
    expect(event.defaultPrevented).toBe(false);
    expect(first).toHaveFocus();
  });
});
