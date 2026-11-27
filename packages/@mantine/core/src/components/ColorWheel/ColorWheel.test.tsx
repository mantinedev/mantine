import { startTransition, Suspense, useState } from 'react';
import { fireEvent } from '@testing-library/react';
import { render, screen, tests } from '@mantine-tests/core';
import { ColorWheel, ColorWheelProps, ColorWheelStylesNames } from './ColorWheel';

const defaultProps: ColorWheelProps = {
  'aria-label': 'Test wheel',
};

function mockRect(element: HTMLElement) {
  element.getBoundingClientRect = () =>
    ({ left: 0, top: 0, width: 200, height: 200, right: 200, bottom: 200, x: 0, y: 0 }) as DOMRect;
}

function pointAt(degree: number) {
  const radians = (degree * Math.PI) / 180;
  return { clientX: 100 + 90 * Math.sin(radians), clientY: 100 - 90 * Math.cos(radians) };
}

describe('@mantine/core/ColorWheel', () => {
  tests.axe([<ColorWheel {...defaultProps} />]);

  tests.itSupportsSystemProps<ColorWheelProps, ColorWheelStylesNames>({
    component: ColorWheel,
    props: defaultProps,
    varsResolver: true,
    displayName: '@mantine/core/ColorWheel',
    stylesApiSelectors: ['root', 'thumb'],
  });

  it('sets slider aria attributes based on the value', () => {
    render(<ColorWheel {...defaultProps} value={120} />);
    const thumb = screen.getByRole('slider');
    expect(thumb).toHaveAttribute('aria-valuenow', '120');
    expect(thumb).toHaveAttribute('aria-valuemin', '0');
    expect(thumb).toHaveAttribute('aria-valuemax', '360');
    expect(thumb).toHaveAttribute('aria-valuetext', '120°');
  });

  it('renders hidden input with correct name and value', () => {
    const { container } = render(<ColorWheel {...defaultProps} value={120} name="test-name" />);
    const input = container.querySelector('input[type="hidden"]');
    expect(input).toHaveAttribute('name', 'test-name');
    expect(input).toHaveAttribute('value', '120');
  });

  it('sets thumb tabIndex to -1 when disabled', () => {
    render(<ColorWheel {...defaultProps} disabled />);
    expect(screen.getByRole('slider')).toHaveAttribute('tabindex', '-1');
  });

  it('uses direct thumb naming and tab order ahead of attributes and excludes a disabled thumb', () => {
    const thumb = {
      'aria-label': 'Hue',
      'aria-labelledby': 'hue-label',
      'aria-describedby': 'hue-help',
      'aria-valuetext': 'Red',
      tabIndex: 1,
    };
    const direct = {
      'aria-label': 'Direct hue',
      'aria-labelledby': 'direct-label',
      'aria-describedby': 'direct-help',
      'aria-valuetext': 'Warm red',
      tabIndex: 0,
    };
    const { rerender } = render(<ColorWheel attributes={{ thumb }} />);
    const slider = screen.getByRole('slider');
    for (const [name, value] of Object.entries(thumb)) {
      expect(slider).toHaveAttribute(name.toLowerCase(), String(value));
    }
    rerender(
      <>
        <ColorWheel attributes={{ thumb }} {...direct} />
      </>
    );
    for (const [name, value] of Object.entries(direct)) {
      expect(slider).toHaveAttribute(name.toLowerCase(), String(value));
    }
    rerender(
      <>
        <ColorWheel disabled attributes={{ thumb }} {...direct} />
      </>
    );
    expect(slider).toHaveAttribute('tabindex', '-1');
  });

  it('composes root handlers once and skips canceled pointer and keyboard changes', () => {
    const onChange = jest.fn();
    const onScrubStart = jest.fn();
    const direct = jest.fn();
    const cancel = jest.fn((event: React.SyntheticEvent) => event.preventDefault());
    const handlers = (listener: React.ReactEventHandler) => ({
      onKeyDown: listener,
      onMouseDownCapture: listener,
      onTouchStartCapture: listener,
    });
    const view = (listener: React.ReactEventHandler) => (
      <ColorWheel
        data-testid="root"
        {...handlers(listener)}
        attributes={{ root: handlers(cancel) }}
        onChange={onChange}
        onScrubStart={onScrubStart}
      />
    );
    const { rerender } = render(view(direct));
    const root = screen.getByTestId('root');
    mockRect(root);
    const interact = () => {
      fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowRight' });
      fireEvent.mouseDown(root, pointAt(90));
      fireEvent.mouseUp(document, pointAt(90));
      fireEvent.touchStart(root, { touches: [pointAt(180)], cancelable: true });
      expect(fireEvent.touchMove(document, { touches: [pointAt(90)], cancelable: true })).toBe(
        true
      );
      fireEvent.touchEnd(document, { changedTouches: [pointAt(90)] });
    };
    interact();
    expect(direct).toHaveBeenCalledTimes(3);
    expect(cancel).toHaveBeenCalledTimes(3);
    rerender(<>{view(cancel)}</>);
    interact();
    expect(cancel).toHaveBeenCalledTimes(6);
    expect(screen.getByRole('slider')).not.toHaveFocus();
    expect(onScrubStart).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('changes value with the keyboard', () => {
    const onChange = jest.fn();
    const onChangeEnd = jest.fn();
    render(
      <ColorWheel {...defaultProps} value={100} onChange={onChange} onChangeEnd={onChangeEnd} />
    );

    fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith(101);
    expect(onChangeEnd).toHaveBeenLastCalledWith(101);
  });

  it('does not fire change callbacks for unsupported keys', () => {
    const onChange = jest.fn();
    const onChangeEnd = jest.fn();
    render(
      <ColorWheel {...defaultProps} value={100} onChange={onChange} onChangeEnd={onChangeEnd} />
    );

    fireEvent.keyDown(screen.getByRole('slider'), { key: 'Tab' });
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'a' });
    expect(onChange).not.toHaveBeenCalled();
    expect(onChangeEnd).not.toHaveBeenCalled();
  });

  it('rounds pointer value to the nearest step', () => {
    const onChange = jest.fn();
    const { container } = render(<ColorWheel {...defaultProps} step={30} onChange={onChange} />);
    const root = container.querySelector<HTMLElement>('.mantine-ColorWheel-root')!;
    mockRect(root);

    fireEvent.mouseDown(root, pointAt(46));
    fireEvent.mouseUp(document, pointAt(46));
    expect(onChange).toHaveBeenLastCalledWith(60);
  });

  it('releases a canceled touch without committing an end value or capturing the next gesture', () => {
    const onChange = jest.fn();
    const onChangeEnd = jest.fn();
    const onScrubEnd = jest.fn();
    render(
      <ColorWheel
        {...defaultProps}
        data-testid="wheel"
        onChange={onChange}
        onChangeEnd={onChangeEnd}
        onScrubEnd={onScrubEnd}
      />
    );
    const root = screen.getByTestId('wheel');
    mockRect(root);
    fireEvent.touchStart(root, { touches: [pointAt(40)] });
    expect(onChange).toHaveBeenLastCalledWith(40);
    fireEvent.touchCancel(root);
    const canScroll = fireEvent.touchMove(document.body, {
      cancelable: true,
      touches: [pointAt(90)],
    });
    fireEvent.touchEnd(document.body, { changedTouches: [pointAt(90)] });

    expect(canScroll).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChangeEnd).not.toHaveBeenCalled();
    expect(onScrubEnd).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '40');
  });

  it('keeps the committed pointer step while a transition is suspended', () => {
    const pending = new Promise<void>(() => {});
    const Suspend = jest.fn(() => {
      throw pending;
    });
    const onChange = jest.fn();

    function Demo({ settled = false }: { settled?: boolean }) {
      const [step, setStep] = useState(1);
      return (
        <>
          <button type="button" onClick={() => startTransition(() => setStep(90))}>
            Change step
          </button>
          <Suspense fallback={null}>
            <ColorWheel {...defaultProps} data-testid="wheel" step={step} onChange={onChange} />
            {step === 90 && !settled && <Suspend />}
          </Suspense>
        </>
      );
    }

    const { rerender } = render(<Demo />);
    const root = screen.getByTestId('wheel');
    mockRect(root);
    fireEvent.click(screen.getByRole('button'));
    expect(Suspend).toHaveBeenCalled();
    fireEvent.mouseDown(root, pointAt(46));
    expect(onChange).toHaveBeenLastCalledWith(46);

    rerender(
      <>
        <Demo settled />
      </>
    );
    fireEvent.mouseUp(document, pointAt(46));
    expect(onChange).toHaveBeenLastCalledWith(90);
  });

  it('removes document listeners when unmounted during a drag', () => {
    const onChange = jest.fn();
    const onChangeEnd = jest.fn();
    const onScrubEnd = jest.fn();
    const { container, unmount } = render(
      <ColorWheel
        {...defaultProps}
        onChange={onChange}
        onChangeEnd={onChangeEnd}
        onScrubEnd={onScrubEnd}
      />
    );
    const root = container.querySelector<HTMLElement>('.mantine-ColorWheel-root')!;
    mockRect(root);

    fireEvent.mouseDown(root, pointAt(40));
    fireEvent.mouseMove(document, pointAt(50));
    unmount();
    onChange.mockClear();
    fireEvent.mouseMove(document, pointAt(55));
    fireEvent.mouseUp(document, pointAt(60));

    expect(onChange).not.toHaveBeenCalled();
    expect(onChangeEnd).not.toHaveBeenCalled();
    expect(onScrubEnd).not.toHaveBeenCalled();
  });

  it('uses the latest props during a drag', () => {
    const onChange = jest.fn();
    const onChangeEnd = jest.fn();
    const { container, rerender } = render(
      <ColorWheel {...defaultProps} onChange={onChange} onChangeEnd={onChangeEnd} />
    );
    const root = container.querySelector<HTMLElement>('.mantine-ColorWheel-root')!;
    mockRect(root);

    fireEvent.mouseDown(root, pointAt(40));
    expect(onChange).toHaveBeenLastCalledWith(40);

    rerender(
      <>
        <ColorWheel {...defaultProps} onChange={onChange} onChangeEnd={onChangeEnd} disabled />
      </>
    );
    onChange.mockClear();
    fireEvent.mouseMove(document, pointAt(90));
    fireEvent.mouseUp(document, pointAt(90));

    expect(onChange).not.toHaveBeenCalled();
    expect(onChangeEnd).not.toHaveBeenCalled();
  });

  it('forwards aria-labelledby and aria-describedby to the slider element', () => {
    const { container } = render(
      <ColorWheel aria-labelledby="wheel-label" aria-describedby="wheel-description" />
    );
    const slider = screen.getByRole('slider');
    expect(slider).toHaveAttribute('aria-labelledby', 'wheel-label');
    expect(slider).toHaveAttribute('aria-describedby', 'wheel-description');
    expect(container.querySelector('.mantine-ColorWheel-root')).not.toHaveAttribute(
      'aria-labelledby'
    );
  });

  it('wraps keyboard values for steps that do not divide 360', () => {
    const onChange = jest.fn();
    const { rerender } = render(
      <ColorWheel {...defaultProps} value={0} step={7} onChange={onChange} />
    );
    const slider = screen.getByRole('slider');

    fireEvent.keyDown(slider, { key: 'ArrowLeft' });
    expect(onChange).toHaveBeenLastCalledWith(357);

    fireEvent.keyDown(slider, { key: 'End' });
    expect(onChange).toHaveBeenLastCalledWith(357);

    rerender(
      <>
        <ColorWheel {...defaultProps} value={357} step={7} onChange={onChange} />
      </>
    );
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith(0);

    fireEvent.keyDown(slider, { key: 'ArrowLeft' });
    expect(onChange).toHaveBeenLastCalledWith(350);
  });

  it('keeps keyboard stepping with a thumb listener unless it prevents default', () => {
    const onKeyDown = jest.fn();
    render(<ColorWheel defaultValue={50} step={5} attributes={{ thumb: { onKeyDown } }} />);
    const slider = screen.getByRole('slider');
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(slider).toHaveAttribute('aria-valuenow', '55');
    onKeyDown.mockImplementation((event) => event.preventDefault());
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(slider).toHaveAttribute('aria-valuenow', '55');
  });

  it.each(['onKeyDown', 'onKeyDownCapture'])(
    'preserves hue shortcuts when %s stops bubbling',
    (prop) => {
      const root = jest.fn();
      const onChangeEnd = jest.fn();
      const stop = jest.fn((event: React.KeyboardEvent) => {
        event.stopPropagation();
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
        }
      });
      render(
        <ColorWheel
          defaultValue={50}
          onKeyDown={root}
          onChangeEnd={onChangeEnd}
          attributes={{ thumb: { [prop]: stop } }}
        />
      );
      const thumb = screen.getByRole('slider');
      fireEvent.keyDown(thumb, { key: 'ArrowRight' });
      fireEvent.keyDown(thumb, { key: 'ArrowLeft' });
      expect(thumb).toHaveAttribute('aria-valuenow', '51');
      expect(onChangeEnd.mock.calls).toEqual([[51]]);
      expect(stop).toHaveBeenCalledTimes(2);
      expect(root).not.toHaveBeenCalled();
    }
  );

  it('focuses the slider element on mousedown without scrolling', () => {
    const onMouseDownCapture = jest.fn();
    const focus = jest.spyOn(HTMLElement.prototype, 'focus');
    const { container } = render(
      <ColorWheel {...defaultProps} onMouseDownCapture={onMouseDownCapture} />
    );
    const root = container.querySelector<HTMLElement>('.mantine-ColorWheel-root')!;
    mockRect(root);
    fireEvent.mouseDown(root, pointAt(90));
    fireEvent.mouseUp(document, pointAt(90));
    expect(screen.getByRole('slider')).toHaveFocus();
    expect(onMouseDownCapture).toHaveBeenCalledTimes(1);
    expect(focus).toHaveBeenCalledWith(expect.objectContaining({ preventScroll: true }));
    focus.mockRestore();
  });

  it('does not focus the slider element on mousedown when disabled', () => {
    const { container } = render(<ColorWheel {...defaultProps} disabled />);
    const root = container.querySelector<HTMLElement>('.mantine-ColorWheel-root')!;
    mockRect(root);
    fireEvent.mouseDown(root, pointAt(90));
    fireEvent.mouseUp(document, pointAt(90));
    expect(screen.getByRole('slider')).not.toHaveFocus();
  });

  it('keeps pointer selection and thumb focus with consumer root and thumb refs', () => {
    const rootRef = jest.fn();
    const thumbRef = jest.fn();
    const onChange = jest.fn();
    const { container } = render(
      <ColorWheel
        attributes={{ root: { ref: rootRef }, thumb: { ref: thumbRef } }}
        onChange={onChange}
      />
    );
    const root = container.querySelector<HTMLElement>('.mantine-ColorWheel-root')!;
    const thumb = screen.getByRole('slider');
    expect(rootRef).toHaveBeenCalledWith(root);
    expect(thumbRef).toHaveBeenCalledWith(thumb);
    mockRect(root);
    fireEvent.mouseDown(root, pointAt(90));
    fireEvent.mouseUp(document, pointAt(90));
    expect(thumb).toHaveFocus();
    expect(onChange).toHaveBeenLastCalledWith(90);
  });
});
