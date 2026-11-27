import { createRef } from 'react';
import { act, fireEvent, waitFor } from '@testing-library/react';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { FocusTrap } from '../FocusTrap';
import { CompareSlider, CompareSliderProps, CompareSliderStylesNames } from './CompareSlider';

const defaultProps: CompareSliderProps = {
  'aria-label': 'Test compare slider',
  before: <div>Before</div>,
  after: <div>After</div>,
};

function mockBounds(element: HTMLElement) {
  element.getBoundingClientRect = () =>
    ({ left: 20, top: 10, width: 200, height: 100, right: 220, bottom: 110 }) as DOMRect;
}

describe('@mantine/core/CompareSlider', () => {
  tests.axe([<CompareSlider {...defaultProps} />]);

  tests.itSupportsSystemProps<CompareSliderProps, CompareSliderStylesNames>({
    component: CompareSlider,
    props: defaultProps,
    displayName: '@mantine/core/CompareSlider',
    varsResolver: true,
    stylesApiSelectors: ['root', 'before', 'after', 'divider', 'handle'],
  });

  it('renders before and after content', () => {
    render(<CompareSlider {...defaultProps} />);
    expect(screen.getByText('Before')).toBeInTheDocument();
    expect(screen.getByText('After')).toBeInTheDocument();
  });

  it('sets slider aria attributes based on the position', () => {
    render(<CompareSlider {...defaultProps} position={40} />);
    const handle = screen.getByRole('slider');
    expect(handle).toHaveAttribute('aria-valuenow', '40');
    expect(handle).toHaveAttribute('aria-valuemin', '0');
    expect(handle).toHaveAttribute('aria-valuemax', '100');
    expect(handle).toHaveAttribute('aria-valuetext', '40%');
    expect(handle).toHaveAttribute('aria-orientation', 'horizontal');
  });

  it('sets aria-orientation based on the orientation prop', () => {
    render(<CompareSlider {...defaultProps} orientation="vertical" />);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-orientation', 'vertical');
  });

  it('resolves handle naming, value text and tab order from attributes or direct props', () => {
    const handle = {
      'aria-label': 'Layer comparison',
      'aria-labelledby': 'layer-label',
      'aria-describedby': 'layer-help',
      'aria-valuetext': 'Equal areas',
      tabIndex: 2,
    };
    const direct = {
      'aria-label': 'Direct comparison',
      'aria-labelledby': 'direct-label',
      'aria-describedby': 'direct-help',
      'aria-valuetext': 'Half visible',
      tabIndex: 0,
    };
    const { rerender } = render(<CompareSlider attributes={{ handle }} />);
    const slider = screen.getByRole('slider');
    for (const [name, value] of Object.entries(handle)) {
      expect(slider).toHaveAttribute(name.toLowerCase(), String(value));
    }
    rerender(
      <>
        <CompareSlider attributes={{ handle }} {...direct} />
      </>
    );
    for (const [name, value] of Object.entries(direct)) {
      expect(slider).toHaveAttribute(name.toLowerCase(), String(value));
    }
  });

  it('composes root pointer handlers once and leaves canceled hover and drag positions unchanged', () => {
    const direct = jest.fn();
    const cancel = jest.fn((event: React.SyntheticEvent) => event.preventDefault());
    const handlers = (listener: React.ReactEventHandler) => ({
      onKeyDown: listener,
      onMouseMove: listener,
      onMouseDownCapture: listener,
      onTouchStartCapture: listener,
    });
    const view = (listener: React.ReactEventHandler) => (
      <CompareSlider
        data-testid="root"
        changePositionOnHover
        {...handlers(listener)}
        attributes={{ root: handlers(cancel) }}
      />
    );
    const { rerender } = render(view(direct));
    const root = screen.getByTestId('root');
    mockBounds(root);
    const point = { clientX: 70, clientY: 40 };
    const interact = () => {
      fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowRight' });
      fireEvent.mouseMove(root, point);
      fireEvent.mouseDown(root, point);
      fireEvent.mouseUp(document);
      fireEvent.touchStart(root, { changedTouches: [point], cancelable: true });
      expect(fireEvent.touchMove(document, { changedTouches: [point], cancelable: true })).toBe(
        true
      );
      fireEvent.touchEnd(document);
      expect(screen.getByRole('slider')).not.toHaveFocus();
      expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '50');
    };
    interact();
    expect(direct).toHaveBeenCalledTimes(4);
    expect(cancel).toHaveBeenCalledTimes(4);
    rerender(<>{view(cancel)}</>);
    interact();
    expect(cancel).toHaveBeenCalledTimes(8);
  });

  it('skips both disabled layers in the tab order without hiding the slider', async () => {
    const click = jest.fn();
    const view = (disabled: boolean, afterInert = false) => (
      <FocusTrap>
        <div>
          <button type="button" data-autofocus>
            Start
          </button>
          <CompareSlider
            aria-label="Comparison"
            disabled={disabled}
            before={
              <button type="button" onClick={click}>
                Before
              </button>
            }
            after={
              <button type="button" onClick={click}>
                After
              </button>
            }
            attributes={{ after: { inert: afterInert } }}
          />
          <button type="button">Next</button>
        </div>
      </FocusTrap>
    );
    const { rerender } = render(view(true));
    const handle = screen.getByRole('slider', { name: 'Comparison' });
    expect(handle).toHaveAttribute('aria-disabled', 'true');
    expect(handle.closest('[inert]')).toBeNull();
    expect(screen.getByText('Before').closest('[inert]')).not.toBeNull();
    expect(screen.getByText('After').closest('[inert]')).not.toBeNull();
    await waitFor(() => expect(screen.getByText('Start')).toHaveFocus());
    await userEvent.tab();
    expect(screen.getByText('Next')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(click).not.toHaveBeenCalled();
    rerender(view(false));
    expect(screen.getByText('Before').closest('[inert]')).toBeNull();
    expect(screen.getByText('After').closest('[inert]')).toBeNull();
    rerender(view(false, true));
    expect(screen.getByText('After').closest('[inert]')).not.toBeNull();
  });

  it('exposes fractional keyboard changes on the slider handle', () => {
    render(<CompareSlider {...defaultProps} defaultPosition={50} keyboardStep={0.25} />);
    const handle = screen.getByRole('slider');
    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(handle).toHaveAttribute('aria-valuenow', '50.25');
    expect(handle).toHaveAttribute('aria-valuetext', '50.25%');
  });

  it('announces a concise percentage without rounding the reported hover position', () => {
    const onPositionChange = jest.fn();
    render(
      <CompareSlider
        {...defaultProps}
        data-testid="root"
        changePositionOnHover
        onPositionChange={onPositionChange}
      />
    );
    const root = screen.getByTestId('root');
    jest.spyOn(root, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 300, 100));
    fireEvent.mouseMove(root, { clientX: 100, clientY: 50 });
    const handle = screen.getByRole('slider');
    expect(handle).toHaveAttribute('aria-valuetext', '33.33%');
    expect(handle).toHaveAttribute('aria-valuenow', String((100 / 300) * 100));
    expect(onPositionChange).toHaveBeenLastCalledWith((100 / 300) * 100);
  });

  it.each([
    [0.1, 0.2, '0.3%'],
    [50, 1e-7, '50.0000001%'],
    [0, 1e-120, '1e-120%'],
  ] as const)('announces the keyboard step from %s by %s', (start, step, text) => {
    render(<CompareSlider {...defaultProps} defaultPosition={start} keyboardStep={step} />);
    const handle = screen.getByRole('slider');
    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(handle).toHaveAttribute('aria-valuetext', text);
  });

  it('makes only fully hidden layers inert and restores them when the divider moves', () => {
    render(
      <CompareSlider
        {...defaultProps}
        before={<button type="button">Before</button>}
        after={<button type="button">After</button>}
        defaultPosition={0}
      />
    );
    const before = screen.getByText('Before');
    const after = screen.getByText('After');
    const handle = screen.getByRole('slider');

    expect(before.closest('[inert]')).not.toBeNull();
    expect(after.closest('[inert]')).toBeNull();
    fireEvent.keyDown(handle, { key: 'End' });
    expect(before.closest('[inert]')).toBeNull();
    expect(after.closest('[inert]')).not.toBeNull();
    fireEvent.keyDown(handle, { key: 'ArrowLeft' });
    expect(before.closest('[inert]')).toBeNull();
    expect(after.closest('[inert]')).toBeNull();
  });

  it('composes handle keydown attributes and respects preventDefault', () => {
    const onKeyDown = jest.fn((event: React.KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
      }
    });
    render(<CompareSlider {...defaultProps} attributes={{ handle: { onKeyDown } }} />);
    const handle = screen.getByRole('slider');
    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(handle).toHaveAttribute('aria-valuenow', '55');
    fireEvent.keyDown(handle, { key: 'ArrowLeft' });
    expect(handle).toHaveAttribute('aria-valuenow', '55');
    expect(onKeyDown).toHaveBeenCalledTimes(2);
  });

  it.each(['onKeyDown', 'onKeyDownCapture'])(
    'preserves handle shortcuts when %s stops bubbling',
    (prop) => {
      const root = jest.fn();
      const onPositionChange = jest.fn();
      const stop = jest.fn((event: React.KeyboardEvent) => {
        event.stopPropagation();
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
        }
      });
      render(
        <CompareSlider
          {...defaultProps}
          onKeyDown={root}
          onPositionChange={onPositionChange}
          attributes={{ handle: { [prop]: stop } }}
        />
      );
      const handle = screen.getByRole('slider');
      fireEvent.keyDown(handle, { key: 'ArrowRight' });
      fireEvent.keyDown(handle, { key: 'ArrowLeft' });
      expect(handle).toHaveAttribute('aria-valuenow', '55');
      expect(onPositionChange.mock.calls).toEqual([[55]]);
      expect(stop).toHaveBeenCalledTimes(2);
      expect(root).not.toHaveBeenCalled();
    }
  );

  it('forwards aria-labelledby to the slider handle', () => {
    render(<CompareSlider before="Before" after="After" aria-labelledby="label-id" />);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-labelledby', 'label-id');
  });

  it('sets handle tabIndex to -1 when disabled', () => {
    render(<CompareSlider {...defaultProps} disabled />);
    expect(screen.getByRole('slider')).toHaveAttribute('tabindex', '-1');
  });

  it('changes position with the keyboard', () => {
    const onPositionChange = jest.fn();
    render(<CompareSlider {...defaultProps} position={50} onPositionChange={onPositionChange} />);
    const handle = screen.getByRole('slider');

    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(onPositionChange).toHaveBeenLastCalledWith(55);

    fireEvent.keyDown(handle, { key: 'ArrowLeft' });
    expect(onPositionChange).toHaveBeenLastCalledWith(45);
  });

  it('respects keyboardStep', () => {
    const onPositionChange = jest.fn();
    render(
      <CompareSlider
        {...defaultProps}
        position={50}
        keyboardStep={20}
        onPositionChange={onPositionChange}
      />
    );

    fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowRight' });
    expect(onPositionChange).toHaveBeenLastCalledWith(70);
  });

  it('sets position to 0 with Home and to 100 with End', () => {
    const onPositionChange = jest.fn();
    render(<CompareSlider {...defaultProps} position={40} onPositionChange={onPositionChange} />);
    const handle = screen.getByRole('slider');

    fireEvent.keyDown(handle, { key: 'Home' });
    expect(onPositionChange).toHaveBeenLastCalledWith(0);

    fireEvent.keyDown(handle, { key: 'End' });
    expect(onPositionChange).toHaveBeenLastCalledWith(100);
  });

  it('clamps position within the 0-100 range', () => {
    const onPositionChange = jest.fn();
    const { rerender } = render(
      <CompareSlider {...defaultProps} position={0} onPositionChange={onPositionChange} />
    );

    fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowLeft' });
    expect(onPositionChange).toHaveBeenLastCalledWith(0);

    rerender(
      <CompareSlider {...defaultProps} position={100} onPositionChange={onPositionChange} />
    );
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowRight' });
    expect(onPositionChange).toHaveBeenLastCalledWith(100);
  });

  it('inverts arrow keys direction for vertical orientation', () => {
    const onPositionChange = jest.fn();
    render(
      <CompareSlider
        {...defaultProps}
        orientation="vertical"
        position={50}
        onPositionChange={onPositionChange}
      />
    );
    const handle = screen.getByRole('slider');

    fireEvent.keyDown(handle, { key: 'ArrowDown' });
    expect(onPositionChange).toHaveBeenLastCalledWith(55);

    fireEvent.keyDown(handle, { key: 'ArrowUp' });
    expect(onPositionChange).toHaveBeenLastCalledWith(45);
  });

  it('does not change position for unsupported keys', () => {
    const onPositionChange = jest.fn();
    render(<CompareSlider {...defaultProps} position={50} onPositionChange={onPositionChange} />);
    const handle = screen.getByRole('slider');

    fireEvent.keyDown(handle, { key: 'Tab' });
    fireEvent.keyDown(handle, { key: 'a' });
    expect(onPositionChange).not.toHaveBeenCalled();
  });

  it('does not change position with the keyboard when disabled', () => {
    const onPositionChange = jest.fn();
    render(
      <CompareSlider {...defaultProps} position={50} disabled onPositionChange={onPositionChange} />
    );

    fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowRight' });
    expect(onPositionChange).not.toHaveBeenCalled();
  });

  it.each([
    ['horizontal', 25],
    ['vertical', 80],
  ] as const)('tracks %s hover without a transition', (orientation, expected) => {
    const onMouseMove = jest.fn();
    const props = {
      ...defaultProps,
      'data-testid': 'root',
      defaultPosition: 35,
      transition: 200,
      changePositionOnHover: true,
      orientation,
      onMouseMove,
    };
    const { rerender } = render(<CompareSlider {...props} />);
    const root = screen.getByTestId('root');
    const handle = screen.getByRole('slider');
    mockBounds(root);
    expect(root.style.getPropertyValue('--compare-position')).toBe('35%');

    fireEvent.mouseMove(root, { clientX: 70, clientY: 90 });
    expect(root.style.getPropertyValue('--compare-position')).toBe(`${expected}%`);
    expect(handle).toHaveAttribute('aria-valuenow', String(expected));
    expect(root.style.getPropertyValue('--compare-transition-duration')).toBe('0ms');
    expect(onMouseMove).toHaveBeenCalledTimes(1);

    rerender(<CompareSlider {...props} disabled />);
    fireEvent.mouseMove(root, { clientX: 20, clientY: 10 });
    expect(handle).toHaveAttribute('aria-valuenow', String(expected));
  });

  it.each([
    ['horizontal', 25, 75],
    ['vertical', 80, 30],
  ] as const)(
    'tracks a %s drag from a custom SVG handle and restores the transition on release',
    (orientation, start, moved) => {
      jest.useFakeTimers();
      try {
        render(
          <CompareSlider
            {...defaultProps}
            data-testid="root"
            orientation={orientation}
            transition={200}
            handle={
              <button type="button" tabIndex={-1}>
                <svg>
                  <path data-testid="custom-grip" />
                </svg>
              </button>
            }
          />
        );
        const root = screen.getByTestId('root');
        const handle = screen.getByRole('slider');
        mockBounds(root);
        expect(root.style.getPropertyValue('--compare-transition-duration')).toBe('200ms');

        fireEvent.mouseDown(screen.getByTestId('custom-grip'), { clientX: 70, clientY: 90 });
        act(() => {
          jest.advanceTimersByTime(16);
        });
        expect(handle).toHaveFocus();
        expect(handle).toHaveAttribute('aria-valuenow', String(start));
        expect(root.style.getPropertyValue('--compare-transition-duration')).toBe('0ms');

        fireEvent.mouseMove(document, { clientX: 170, clientY: 40 });
        act(() => {
          jest.advanceTimersByTime(16);
        });
        expect(root.style.getPropertyValue('--compare-position')).toBe(`${moved}%`);
        fireEvent.mouseUp(document);
        expect(root.style.getPropertyValue('--compare-transition-duration')).toBe('200ms');
      } finally {
        jest.useRealTimers();
      }
    }
  );

  it('keeps a custom handle draggable when a ref is passed in attributes', () => {
    const handleRef = createRef<HTMLDivElement>();
    const rootRef = createRef<HTMLDivElement>();
    render(
      <CompareSlider
        {...defaultProps}
        data-testid="root"
        transition={200}
        attributes={{ handle: { ref: handleRef }, root: { ref: rootRef } }}
        handle={<button type="button">Grip</button>}
      />
    );
    const root = screen.getByTestId('root');
    expect(rootRef.current).toBe(root);
    expect(handleRef.current).toBe(screen.getByRole('slider'));
    fireEvent.mouseDown(screen.getByText('Grip'));
    expect(handleRef.current).toHaveFocus();
    expect(root.style.getPropertyValue('--compare-transition-duration')).toBe('0ms');
    fireEvent.mouseUp(document);
    expect(root.style.getPropertyValue('--compare-transition-duration')).toBe('200ms');
  });

  it('allows a programmatically focusable layer widget to handle its own pointer events', () => {
    render(
      <CompareSlider
        {...defaultProps}
        data-testid="root"
        changePositionOnHover
        before={
          <div tabIndex={-1} data-testid="widget">
            <span>Map</span>
          </div>
        }
      />
    );
    const widget = screen.getByTestId('widget');
    const target = screen.getByText('Map');
    mockBounds(screen.getByTestId('root'));
    widget.focus();
    fireEvent.mouseMove(target, { clientX: 70, clientY: 90 });
    expect(fireEvent.mouseDown(target, { clientX: 70, clientY: 90 })).toBe(true);
    expect(widget).toHaveFocus();
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '50');
  });

  it('hides the handle when withHandle is false but keeps it focusable', () => {
    render(<CompareSlider {...defaultProps} withHandle={false} />);
    const handle = screen.getByRole('slider');
    expect(handle).toHaveAttribute('data-hidden');
    expect(handle).toHaveAttribute('tabindex', '0');
  });

  it.each([
    [false, false],
    [true, false],
    [true, true],
  ])('skips the custom grip with disabled=%s and withHandle=%s', async (disabled, withHandle) => {
    const onGripClick = jest.fn();
    const onNextClick = jest.fn();
    render(
      <FocusTrap>
        <div>
          <button type="button" data-autofocus>
            Start
          </button>
          <CompareSlider
            {...defaultProps}
            disabled={disabled}
            withHandle={withHandle}
            handle={
              <button type="button" onClick={onGripClick}>
                Grip
              </button>
            }
          />
          <button type="button" onClick={onNextClick}>
            Next
          </button>
        </div>
      </FocusTrap>
    );

    await waitFor(() => expect(screen.getByRole('button', { name: 'Start' })).toHaveFocus());
    await userEvent.tab();
    const slider = screen.getByRole('slider');
    const nextButton = screen.getByRole('button', { name: 'Next' });
    expect(disabled ? nextButton : slider).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(slider).toHaveAttribute('aria-valuenow', disabled ? '50' : '55');
    if (!disabled) {
      await userEvent.tab();
    }
    expect(nextButton).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onNextClick).toHaveBeenCalledTimes(1);
    expect(onGripClick).not.toHaveBeenCalled();
  });

  it('forwards aria-describedby to the slider handle', () => {
    render(<CompareSlider {...defaultProps} aria-describedby="description-id" />);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-describedby', 'description-id');
  });

  it('focuses the slider handle on mousedown on the root without scrolling', () => {
    const onMouseDownCapture = jest.fn();
    const focus = jest.spyOn(HTMLElement.prototype, 'focus');
    render(<CompareSlider {...defaultProps} onMouseDownCapture={onMouseDownCapture} />);
    fireEvent.mouseDown(screen.getByText('Before'));
    expect(screen.getByRole('slider')).toHaveFocus();
    expect(onMouseDownCapture).toHaveBeenCalledTimes(1);
    expect(focus).toHaveBeenCalledWith(expect.objectContaining({ preventScroll: true }));
    focus.mockRestore();
  });

  it('focuses the slider handle on touchstart on the root', () => {
    const onTouchStartCapture = jest.fn();
    render(<CompareSlider {...defaultProps} onTouchStartCapture={onTouchStartCapture} />);
    fireEvent.touchStart(screen.getByText('After'), {
      changedTouches: [{ clientX: 0, clientY: 0 }],
    });
    expect(screen.getByRole('slider')).toHaveFocus();
    expect(onTouchStartCapture).toHaveBeenCalledTimes(1);
  });

  it('leaves native mouse and touch interaction on layer controls intact', () => {
    const onMouseDown = jest.fn();
    render(
      <CompareSlider
        {...defaultProps}
        transition={200}
        data-testid="root"
        before={
          <button type="button" onMouseDown={onMouseDown}>
            <span>Action</span>
          </button>
        }
      />
    );
    const button = screen.getByRole('button');
    const target = screen.getByText('Action');
    button.focus();

    expect(fireEvent.mouseDown(target)).toBe(true);
    expect(onMouseDown).toHaveBeenCalledTimes(1);
    expect(button).toHaveFocus();
    expect(screen.getByTestId('root').style.getPropertyValue('--compare-transition-duration')).toBe(
      '200ms'
    );
    expect(fireEvent.touchStart(target, { changedTouches: [{ clientX: 1, clientY: 1 }] })).toBe(
      true
    );
    expect(button).toHaveFocus();
    expect(screen.getByTestId('root').style.getPropertyValue('--compare-transition-duration')).toBe(
      '200ms'
    );

    const handle = screen.getByRole('slider');
    fireEvent.mouseDown(handle);
    expect(handle).toHaveFocus();
    expect(screen.getByTestId('root').style.getPropertyValue('--compare-transition-duration')).toBe(
      '0ms'
    );
    fireEvent.mouseUp(document);
  });

  it('focuses the hidden slider handle on mousedown when withHandle is false', () => {
    render(<CompareSlider {...defaultProps} withHandle={false} />);
    fireEvent.mouseDown(screen.getByText('Before'));
    expect(screen.getByRole('slider')).toHaveFocus();
  });

  it('does not focus the slider handle on mousedown when disabled', () => {
    render(<CompareSlider {...defaultProps} disabled />);
    fireEvent.mouseDown(screen.getByText('Before'));
    expect(screen.getByRole('slider')).not.toHaveFocus();
  });
});
