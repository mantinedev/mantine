import { render, waitFor } from '@testing-library/react';
import { useFocusTrap } from './use-focus-trap';

function Trap({
  active = true,
  children,
  id,
}: {
  active?: boolean;
  children: React.ReactNode;
  id: string;
}) {
  const ref = useFocusTrap(active);
  return (
    <div ref={ref} id={id}>
      {children}
    </div>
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
