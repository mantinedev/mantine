import { Activity, useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { flushSync } from 'react-dom';
import { useMergedRef } from '../use-merged-ref/use-merged-ref';
import { useMove, UseMoveHandlers, UseMovePosition } from './use-move';

function TestComponent({
  onChange,
  handlers,
  targetRef,
}: {
  onChange: (position: UseMovePosition) => void;
  handlers: UseMoveHandlers;
  targetRef?: React.Ref<HTMLDivElement>;
}) {
  const { ref, active } = useMove<HTMLDivElement>(onChange, handlers);
  return <div ref={useMergedRef(ref, targetRef)} data-testid="target" data-active={active} />;
}

describe('@mantine/hooks/use-move', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('delivers the last move before ending a drag released within one frame', () => {
    const onChange = jest.fn();
    const onScrubEnd = jest.fn();
    render(<TestComponent onChange={onChange} handlers={{ onScrubEnd }} />);
    const target = screen.getByTestId('target');
    jest.spyOn(target, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, 100));

    fireEvent.mouseDown(target, { clientX: 10, clientY: 20 });
    fireEvent.mouseMove(document, { clientX: 70, clientY: 80 });
    fireEvent.mouseUp(document);
    act(() => jest.runAllTimers());

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith({ x: 0.7, y: 0.8 });
    expect(onScrubEnd).toHaveBeenCalledTimes(1);
    expect(onChange.mock.invocationCallOrder[0]).toBeLessThan(
      onScrubEnd.mock.invocationCallOrder[0]
    );
  });

  it.each(['mousedown', 'touchstart'])('leaves a rejected %s gesture to the browser', (type) => {
    const shouldStart = jest.fn().mockReturnValue(false);
    const onChange = jest.fn();
    const onScrubStart = jest.fn();
    render(<TestComponent onChange={onChange} handlers={{ shouldStart, onScrubStart }} />);
    const target = screen.getByTestId('target');
    jest.spyOn(target, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, 100));
    const point = { clientX: 25, clientY: 50 };
    const start = () =>
      type === 'mousedown'
        ? fireEvent.mouseDown(target, point)
        : fireEvent.touchStart(target, { changedTouches: [point], cancelable: true });

    expect(start()).toBe(true);
    expect(shouldStart.mock.calls[0][0]).toMatchObject({ type, target });
    expect(fireEvent.touchMove(document.body, { changedTouches: [point], cancelable: true })).toBe(
      true
    );
    act(() => jest.advanceTimersByTime(20));
    expect(target).toHaveAttribute('data-active', 'false');
    expect(onScrubStart).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();

    shouldStart.mockReturnValue(true);
    expect(start()).toBe(false);
    act(() => jest.advanceTimersByTime(20));
    expect(target).toHaveAttribute('data-active', 'true');
    expect(onChange).toHaveBeenLastCalledWith({ x: 0.25, y: 0.5 });
  });

  it('uses the newly committed change handler during an existing gesture', () => {
    const initial = jest.fn();
    const latest = jest.fn();
    const { rerender } = render(<TestComponent onChange={initial} handlers={{}} />);
    const target = screen.getByTestId('target');
    jest.spyOn(target, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, 100));
    fireEvent.mouseDown(target, { clientX: 10, clientY: 20 });
    act(() => jest.advanceTimersByTime(20));
    expect(initial).toHaveBeenLastCalledWith({ x: 0.1, y: 0.2 });

    rerender(<TestComponent onChange={latest} handlers={{}} />);
    fireEvent.mouseMove(document, { clientX: 70, clientY: 90 });
    act(() => jest.advanceTimersByTime(20));
    fireEvent.mouseUp(document);
    expect(latest).toHaveBeenLastCalledWith({ x: 0.7, y: 0.9 });
    expect(initial).toHaveBeenCalledTimes(1);
  });

  it('honors disabled committed between a pointer move and its animation frame', () => {
    const change = jest.fn();
    const view = (disabled: boolean) => (
      <TestComponent handlers={{}} onChange={(value) => !disabled && change(value)} />
    );
    const { rerender } = render(view(false));
    const target = screen.getByTestId('target');
    jest.spyOn(target, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, 100));
    fireEvent.mouseDown(target, { clientX: 10, clientY: 20 });
    act(() => jest.advanceTimersByTime(20));
    fireEvent.mouseMove(document, { clientX: 70, clientY: 90 });
    rerender(view(true));
    act(() => jest.advanceTimersByTime(20));
    fireEvent.mouseUp(target);
    expect(change.mock.calls).toEqual([[{ x: 0.1, y: 0.2 }]]);
  });

  it('releases the active document listener after a forwarded ref change and unmount', () => {
    const onChange = jest.fn();
    const { unmount, rerender } = render(<TestComponent onChange={onChange} handlers={{}} />);
    const target = screen.getByTestId('target');
    const touch = { clientX: 40, clientY: 20 };
    fireEvent.touchStart(target, { changedTouches: [touch] });
    const nextRef = jest.fn();
    rerender(<TestComponent onChange={onChange} handlers={{}} targetRef={nextRef} />);
    expect(nextRef).toHaveBeenCalledWith(target);
    unmount();
    const canScroll = fireEvent.touchMove(document.body, {
      cancelable: true,
      changedTouches: [touch],
    });
    fireEvent.touchEnd(document);
    expect(canScroll).toBe(true);
  });

  it('finishes the gesture with the handler committed at release', () => {
    const started = jest.fn();
    const released = jest.fn();
    const next = jest.fn();
    const onChange = jest.fn();
    const view = (onScrubEnd: () => void) => (
      <TestComponent onChange={onChange} handlers={{ onScrubEnd }} />
    );
    const { rerender } = render(view(started));
    fireEvent.mouseDown(screen.getByTestId('target'));
    rerender(view(released));
    fireEvent.mouseUp(document);
    rerender(view(next));
    act(() => jest.advanceTimersByTime(1));

    expect(released).toHaveBeenCalledTimes(1);
    expect(started).not.toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  it.each(['mouseup', 'touchend', 'touchcancel'])(
    'delivers the pending position before a React %s handler switches editors',
    (event) => {
      const calls: string[] = [];
      function Editor() {
        const [item, setItem] = useState('A');
        const { ref, active } = useMove<HTMLButtonElement>(
          ({ x }) => calls.push(`move ${item}: ${x}`),
          { onScrubEnd: () => calls.push(`end ${item}`) }
        );
        const switchEditor = () => {
          calls.push(`release ${item}`);
          flushSync(() => setItem('B'));
        };
        return (
          <button
            type="button"
            ref={ref}
            data-testid="target"
            data-active={active}
            onMouseUp={switchEditor}
            onTouchEnd={switchEditor}
            onTouchCancelCapture={(e) => {
              e.stopPropagation();
              switchEditor();
            }}
          >
            {item}
          </button>
        );
      }
      render(<Editor />);
      const target = screen.getByTestId('target');
      jest.spyOn(target, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, 100));
      const point = { clientX: 30, clientY: 50 };
      if (event === 'mouseup') {
        fireEvent.mouseDown(target);
        fireEvent.mouseMove(document, point);
        fireEvent.mouseUp(target);
      } else {
        fireEvent.touchStart(target, { changedTouches: [{ clientX: 0, clientY: 0 }] });
        fireEvent.touchMove(document, { changedTouches: [point] });
        const release = event === 'touchcancel' ? fireEvent.touchCancel : fireEvent.touchEnd;
        release(target, { changedTouches: [point] });
      }
      expect(target).toHaveTextContent('B');
      expect(target).toHaveAttribute('data-active', 'false');
      expect(calls).toEqual(['move A: 0.3', 'release A']);
      act(() => jest.advanceTimersByTime(20));
      expect(calls).toEqual(['move A: 0.3', 'release A', 'end A']);
    }
  );

  it('finishes each drag with its own position when two releases precede the next frame', () => {
    const onEnd = jest.fn();
    let x = 0;
    render(
      <TestComponent
        onChange={(position) => {
          x = position.x;
        }}
        handlers={{ onScrubEnd: () => onEnd(x) }}
      />
    );
    const target = screen.getByTestId('target');
    jest.spyOn(target, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, 100));
    for (const clientX of [20, 70]) {
      fireEvent.mouseDown(target, { clientX, clientY: 50 });
      fireEvent.mouseUp(document);
    }
    act(() => jest.advanceTimersByTime(20));
    expect(onEnd.mock.calls).toEqual([[0.2], [0.7]]);
  });

  it('does not capture later touch events when onScrubStart unmounts the hook', () => {
    const onChange = jest.fn();
    const onScrubEnd = jest.fn();
    const onScrubStart = jest.fn();
    const { unmount } = render(
      <TestComponent onChange={onChange} handlers={{ onScrubStart, onScrubEnd }} />
    );
    onScrubStart.mockImplementationOnce(unmount);
    const changedTouches = [{ clientX: 20, clientY: 30 }];
    fireEvent.touchStart(screen.getByTestId('target'), { changedTouches });
    fireEvent.touchEnd(document, { changedTouches });
    expect(fireEvent.touchMove(document.body, { changedTouches, cancelable: true })).toBe(true);
    act(() => jest.advanceTimersByTime(20));
    expect(onChange).not.toHaveBeenCalled();
    expect(onScrubEnd).not.toHaveBeenCalled();
  });

  it('restores an idle target when Activity hides it during a drag', () => {
    const onChange = jest.fn();
    const view = (mode: 'visible' | 'hidden') => (
      <Activity mode={mode}>
        <TestComponent onChange={onChange} handlers={{}} />
      </Activity>
    );
    const { rerender } = render(view('visible'));
    const target = screen.getByTestId('target');
    jest.spyOn(target, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, 100));
    fireEvent.mouseDown(target, { clientX: 10, clientY: 20 });
    expect(target).toHaveAttribute('data-active', 'true');

    rerender(view('hidden'));
    rerender(view('visible'));
    expect(target).toHaveAttribute('data-active', 'false');
    fireEvent.mouseMove(document, { clientX: 60, clientY: 70 });
    act(() => jest.advanceTimersByTime(20));
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.mouseDown(target, { clientX: 50, clientY: 25 });
    act(() => jest.advanceTimersByTime(20));
    expect(target).toHaveAttribute('data-active', 'true');
    expect(onChange).toHaveBeenLastCalledWith({ x: 0.5, y: 0.25 });
    fireEvent.mouseUp(document);
    expect(target).toHaveAttribute('data-active', 'false');
  });

  it.each(['touchend', 'touchcancel'])('ends scrubbing on %s and allows another drag', (event) => {
    const onChange = jest.fn();
    const onScrubStart = jest.fn();
    const onScrubEnd = jest.fn();
    render(<TestComponent onChange={onChange} handlers={{ onScrubStart, onScrubEnd }} />);
    const target = screen.getByTestId('target');
    jest.spyOn(target, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, 100));

    fireEvent.touchStart(target, { changedTouches: [{ clientX: 25, clientY: 50 }] });
    act(() => jest.advanceTimersByTime(20));
    expect(target).toHaveAttribute('data-active', 'true');
    expect(onScrubStart).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith({ x: 0.25, y: 0.5 });

    fireEvent(target, new Event(event, { bubbles: true }));
    act(() => jest.advanceTimersByTime(20));
    expect(target).toHaveAttribute('data-active', 'false');
    expect(onScrubEnd).toHaveBeenCalledTimes(1);

    fireEvent.touchMove(document, { changedTouches: [{ clientX: 75, clientY: 75 }] });
    fireEvent(target, new Event(event, { bubbles: true }));
    act(() => jest.advanceTimersByTime(20));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onScrubEnd).toHaveBeenCalledTimes(1);

    fireEvent.touchStart(target, { changedTouches: [{ clientX: 50, clientY: 25 }] });
    act(() => jest.advanceTimersByTime(20));
    expect(target).toHaveAttribute('data-active', 'true');
    expect(onScrubStart).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenLastCalledWith({ x: 0.5, y: 0.25 });

    fireEvent.touchEnd(target);
    act(() => jest.advanceTimersByTime(20));
    expect(target).toHaveAttribute('data-active', 'false');
    expect(onScrubEnd).toHaveBeenCalledTimes(2);
  });

  it('removes touch cancellation listeners when unmounted during a drag', () => {
    const onScrubEnd = jest.fn();
    const { unmount } = render(<TestComponent onChange={jest.fn()} handlers={{ onScrubEnd }} />);
    fireEvent.touchStart(screen.getByTestId('target'), {
      changedTouches: [{ clientX: 25, clientY: 50 }],
    });
    unmount();
    fireEvent.touchCancel(document);
    act(() => jest.runAllTimers());
    expect(onScrubEnd).not.toHaveBeenCalled();
  });
  it('uses updated scrub handlers with a stable onChange callback', () => {
    const onChange = jest.fn();
    const previousStart = jest.fn();
    const previousEnd = jest.fn();
    const nextStart = jest.fn();
    const nextEnd = jest.fn();
    const { rerender } = render(
      <TestComponent
        onChange={onChange}
        handlers={{ onScrubStart: previousStart, onScrubEnd: previousEnd }}
      />
    );

    rerender(
      <TestComponent
        onChange={onChange}
        handlers={{ onScrubStart: nextStart, onScrubEnd: nextEnd }}
      />
    );
    fireEvent.mouseDown(screen.getByTestId('target'), { clientX: 25, clientY: 50 });
    fireEvent.mouseUp(document);
    act(() => jest.advanceTimersByTime(20));

    expect(nextStart).toHaveBeenCalledTimes(1);
    expect(nextEnd).toHaveBeenCalledTimes(1);
    expect(previousStart).not.toHaveBeenCalled();
    expect(previousEnd).not.toHaveBeenCalled();
  });

  it('uses the current onChange and scrub-end callbacks throughout an active drag', () => {
    const previousChange = jest.fn();
    const previousEnd = jest.fn();
    const nextChange = jest.fn();
    const nextEnd = jest.fn();
    const { rerender } = render(
      <TestComponent onChange={previousChange} handlers={{ onScrubEnd: previousEnd }} />
    );
    const target = screen.getByTestId('target');
    jest.spyOn(target, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, 100));
    fireEvent.mouseDown(target, { clientX: 25, clientY: 50 });
    act(() => jest.advanceTimersByTime(20));
    expect(previousChange).toHaveBeenLastCalledWith({ x: 0.25, y: 0.5 });

    rerender(<TestComponent onChange={nextChange} handlers={{ onScrubEnd: nextEnd }} />);
    fireEvent.mouseMove(document, { clientX: 75, clientY: 25 });
    act(() => jest.advanceTimersByTime(20));
    fireEvent.mouseUp(document);
    act(() => jest.advanceTimersByTime(20));

    expect(nextChange).toHaveBeenLastCalledWith({ x: 0.75, y: 0.25 });
    expect(previousChange).toHaveBeenCalledTimes(1);
    expect(nextEnd).toHaveBeenCalledTimes(1);
    expect(previousEnd).not.toHaveBeenCalled();
    expect(target).toHaveAttribute('data-active', 'false');
  });

  it('applies the last position before onScrubEnd when released within one frame', () => {
    const calls: string[] = [];
    const onChange = jest.fn(({ x }: UseMovePosition) => calls.push(`change ${x}`));
    const onScrubEnd = jest.fn(() => calls.push('end'));
    render(<TestComponent onChange={onChange} handlers={{ onScrubEnd }} />);
    const target = screen.getByTestId('target');
    jest.spyOn(target, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, 100));

    fireEvent.mouseDown(target, { clientX: 30, clientY: 50 });
    fireEvent.mouseUp(document);
    act(() => jest.advanceTimersByTime(20));

    expect(calls).toEqual(['change 0.3', 'end']);
  });
});
