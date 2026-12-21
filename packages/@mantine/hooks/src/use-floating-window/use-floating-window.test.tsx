import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { useFloatingWindow, UseFloatingWindowOptions } from './use-floating-window';

function TestWindow(
  props: UseFloatingWindowOptions & {
    children?: React.ReactNode;
    'data-testid'?: string;
  }
) {
  const { children, 'data-testid': testId = 'window', ...options } = props;
  const { ref, isDragging } = useFloatingWindow<HTMLDivElement>(options);

  return (
    <div
      ref={ref}
      data-testid={testId}
      data-dragging={isDragging ? 'true' : 'false'}
      style={{ width: 200, height: 150, position: 'fixed' }}
    >
      {children}
    </div>
  );
}

describe('@mantine/hooks/use-floating-window', () => {
  it('cleans up active drag state, userSelect, and calls onDragEnd on unmount', () => {
    const onDragEnd = jest.fn();

    const { unmount } = render(<TestWindow onDragEnd={onDragEnd} />);
    const el = screen.getByTestId('window');

    fireEvent.mouseDown(el, { button: 0, clientX: 0, clientY: 0 });
    expect(el).toHaveAttribute('data-dragging', 'true');
    expect(document.body.style.userSelect).toBe('none');

    unmount();

    expect(onDragEnd).toHaveBeenCalledTimes(1);
    expect(document.body.style.userSelect).toBe('');
  });

  it('does not reset dragged position to initialPosition when constrainOffset or constrainToViewport changes', () => {
    function Wrapper() {
      const [offset, setOffset] = useState(0);
      const [constrain, setConstrain] = useState(false);

      return (
        <>
          <button type="button" onClick={() => setOffset(10)}>
            change offset
          </button>
          <button type="button" onClick={() => setConstrain(true)}>
            enable constrain
          </button>
          <TestWindow
            initialPosition={{ top: 20, left: 30 }}
            constrainOffset={offset}
            constrainToViewport={constrain}
          />
        </>
      );
    }

    render(<Wrapper />);
    const el = screen.getByTestId('window');
    expect(el.style.left).toBe('30px');
    expect(el.style.top).toBe('20px');

    fireEvent.mouseDown(el, { button: 0, clientX: 30, clientY: 20 });
    fireEvent.mouseMove(document, { clientX: 150, clientY: 120 });
    fireEvent.mouseUp(document);

    expect(el.style.left).toBe('120px');
    expect(el.style.top).toBe('100px');

    fireEvent.click(screen.getByText('change offset'));
    expect(el.style.left).toBe('120px');
    expect(el.style.top).toBe('100px');

    fireEvent.click(screen.getByText('enable constrain'));
    expect(el.style.left).toBe('120px');
    expect(el.style.top).toBe('100px');
  });

  it('clamps the current position when constrainToViewport or constrainOffset changes without reverting to initialPosition', () => {
    const rectSpy = jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 200,
      height: 150,
      top: 0,
      left: 0,
      right: 200,
      bottom: 150,
      x: 0,
      y: 0,
      toJSON: () => {},
    } as DOMRect);

    function Wrapper() {
      const [constrain, setConstrain] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setConstrain(true)}>
            enable constrain
          </button>
          <TestWindow initialPosition={{ top: 20, left: 30 }} constrainToViewport={constrain} />
        </>
      );
    }

    render(<Wrapper />);
    const el = screen.getByTestId('window');

    fireEvent.mouseDown(el, { button: 0, clientX: 30, clientY: 20 });
    fireEvent.mouseMove(document, { clientX: 120, clientY: 100 });
    fireEvent.mouseUp(document);

    expect(el.style.left).toBe('90px');
    expect(el.style.top).toBe('80px');

    fireEvent.mouseDown(el, { button: 0, clientX: 90, clientY: 80 });
    fireEvent.mouseMove(document, { clientX: -100, clientY: -100 });
    fireEvent.mouseUp(document);

    expect(el.style.left).toBe('-190px');
    expect(el.style.top).toBe('-180px');

    fireEvent.click(screen.getByText('enable constrain'));
    expect(el.style.left).toBe('0px');
    expect(el.style.top).toBe('0px');

    rectSpy.mockRestore();
  });

  it('respects updated excludeDragHandleSelector', () => {
    function Wrapper() {
      const [excluded, setExcluded] = useState('.btn-a');
      return (
        <>
          <button type="button" onClick={() => setExcluded('.btn-b')}>
            switch exclude
          </button>
          <TestWindow excludeDragHandleSelector={excluded}>
            <span className="btn-a">a</span>
            <span className="btn-b">b</span>
          </TestWindow>
        </>
      );
    }

    render(<Wrapper />);
    const el = screen.getByTestId('window');

    fireEvent.mouseDown(screen.getByText('b'), { button: 0, clientX: 0, clientY: 0 });
    expect(el).toHaveAttribute('data-dragging', 'true');
    fireEvent.mouseUp(document);

    fireEvent.click(screen.getByText('switch exclude'));

    fireEvent.mouseDown(screen.getByText('b'), { button: 0, clientX: 0, clientY: 0 });
    expect(el).toHaveAttribute('data-dragging', 'false');

    fireEvent.mouseDown(screen.getByText('a'), { button: 0, clientX: 0, clientY: 0 });
    expect(el).toHaveAttribute('data-dragging', 'true');
    fireEvent.mouseUp(document);
  });

  it('ends active drag when enabled changes to false mid-drag', () => {
    const onDragEnd = jest.fn();

    function Wrapper() {
      const [enabled, setEnabled] = useState(true);
      return (
        <>
          <button type="button" onClick={() => setEnabled(false)}>
            disable
          </button>
          <TestWindow enabled={enabled} onDragEnd={onDragEnd} />
        </>
      );
    }

    render(<Wrapper />);
    const el = screen.getByTestId('window');

    fireEvent.mouseDown(el, { button: 0, clientX: 0, clientY: 0 });
    fireEvent.mouseMove(document, { clientX: 40, clientY: 50 });
    expect(el).toHaveAttribute('data-dragging', 'true');
    expect(document.body.style.userSelect).toBe('none');

    fireEvent.click(screen.getByText('disable'));

    expect(el).toHaveAttribute('data-dragging', 'false');
    expect(document.body.style.userSelect).toBe('');
    expect(onDragEnd).toHaveBeenCalledTimes(1);

    fireEvent.mouseMove(document, { clientX: 200, clientY: 200 });
    expect(el.style.left).toBe('40px');
    expect(el.style.top).toBe('50px');
  });

  it('continues dragging smoothly when options update mid-drag', () => {
    function Wrapper() {
      const [pos, setPos] = useState({ x: 0, y: 0 });
      const [offset, setOffset] = useState(0);

      return (
        <TestWindow
          constrainToViewport
          constrainOffset={offset}
          onPositionChange={(next) => {
            setPos(next);
            setOffset(5);
          }}
        >
          <span data-testid="pos">{`${pos.x},${pos.y}`}</span>
        </TestWindow>
      );
    }

    render(<Wrapper />);
    const el = screen.getByTestId('window');

    fireEvent.mouseDown(el, { button: 0, clientX: 0, clientY: 0 });
    fireEvent.mouseMove(document, { clientX: 30, clientY: 40 });
    expect(screen.getByTestId('pos')).toHaveTextContent('30,40');
    expect(el).toHaveAttribute('data-dragging', 'true');

    fireEvent.mouseMove(document, { clientX: 80, clientY: 90 });
    expect(screen.getByTestId('pos')).toHaveTextContent('80,90');

    fireEvent.mouseUp(document);
    expect(el).toHaveAttribute('data-dragging', 'false');
  });

  it('ignores empty touch events without throwing', () => {
    render(<TestWindow />);
    const el = screen.getByTestId('window');

    expect(() => {
      fireEvent.touchStart(el, { touches: [] });
    }).not.toThrow();
    expect(el).toHaveAttribute('data-dragging', 'false');

    fireEvent.touchStart(el, { touches: [{ clientX: 0, clientY: 0 }] });
    expect(el).toHaveAttribute('data-dragging', 'true');

    expect(() => {
      fireEvent.touchMove(document, { touches: [] });
    }).not.toThrow();

    fireEvent.touchEnd(document);
    expect(el).toHaveAttribute('data-dragging', 'false');
  });

  it('cleans up active drag when element detaches while hook remains mounted', () => {
    const onDragEnd = jest.fn();

    function Wrapper() {
      const [attached, setAttached] = useState(true);
      const { ref, isDragging } = useFloatingWindow<HTMLDivElement>({ onDragEnd });

      return (
        <>
          <button type="button" onClick={() => setAttached(false)}>
            detach
          </button>
          <span data-testid="state">{isDragging ? 'dragging' : 'idle'}</span>
          {attached && <div ref={ref} data-testid="target" />}
        </>
      );
    }

    render(<Wrapper />);

    fireEvent.mouseDown(screen.getByTestId('target'), { button: 0, clientX: 0, clientY: 0 });
    expect(screen.getByTestId('state')).toHaveTextContent('dragging');
    expect(document.body.style.userSelect).toBe('none');

    fireEvent.click(screen.getByText('detach'));

    expect(screen.getByTestId('state')).toHaveTextContent('idle');
    expect(document.body.style.userSelect).toBe('');
    expect(onDragEnd).toHaveBeenCalledTimes(1);
  });

  it('calls the latest callbacks after re-render and keeps setPosition constrained', () => {
    const firstEnd = jest.fn();
    const secondEnd = jest.fn();

    function Wrapper() {
      const [swapped, setSwapped] = useState(false);
      const { ref, setPosition } = useFloatingWindow<HTMLDivElement>({
        constrainToViewport: true,
        constrainOffset: 10,
        onDragEnd: swapped ? secondEnd : firstEnd,
      });

      return (
        <>
          <button type="button" onClick={() => setSwapped(true)}>
            swap
          </button>
          <button type="button" onClick={() => setPosition({ top: -50, left: -50 })}>
            move
          </button>
          <div ref={ref} data-testid="target" />
        </>
      );
    }

    render(<Wrapper />);
    const target = screen.getByTestId('target');

    fireEvent.mouseDown(target, { button: 0, clientX: 0, clientY: 0 });
    fireEvent.click(screen.getByText('swap'));
    fireEvent.mouseUp(document);

    expect(firstEnd).not.toHaveBeenCalled();
    expect(secondEnd).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText('move'));
    expect(target.style.left).toBe('10px');
    expect(target.style.top).toBe('10px');
  });
});
