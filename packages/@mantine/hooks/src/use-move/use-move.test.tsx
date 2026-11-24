import { act, fireEvent, render, screen } from '@testing-library/react';
import { useMove, UseMoveHandlers, UseMovePosition } from './use-move';

function TestComponent({
  onChange,
  handlers,
}: {
  onChange: (position: UseMovePosition) => void;
  handlers: UseMoveHandlers;
}) {
  const { ref, active } = useMove(onChange, handlers);
  return <div ref={ref} data-testid="target" data-active={active} />;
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
});
