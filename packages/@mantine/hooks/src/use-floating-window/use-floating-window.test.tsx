import { useEffect } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { useFloatingWindow, UseFloatingWindowOptions } from './use-floating-window';

function Window({ visible = true, ...options }: UseFloatingWindowOptions & { visible?: boolean }) {
  const { ref, isDragging } = useFloatingWindow({
    initialPosition: { left: 10, top: 20 },
    ...options,
  });
  return (
    <>
      {visible && <div data-testid="window" ref={ref} />}
      <output>{String(isDragging)}</output>
    </>
  );
}

describe('useFloatingWindow', () => {
  afterEach(() => {
    document.body.style.userSelect = '';
    document.body.style.webkitUserSelect = '';
  });

  it('clamps the current position and keeps dragging with updated options', () => {
    const { rerender } = render(<Window />);
    const target = screen.getByTestId('window');
    fireEvent.mouseDown(target);
    fireEvent.mouseMove(document, { clientX: 80, clientY: 30 });
    rerender(<Window constrainToViewport constrainOffset={40} axis="y" />);
    expect(target).toHaveStyle({ left: '80px', top: '40px' });
    fireEvent.mouseMove(document, { clientX: 120, clientY: 90 });
    expect(target).toHaveStyle({ left: '80px', top: '90px' });
    fireEvent.mouseUp(document);
    rerender(<Window initialPosition={{ left: 0, top: 0 }} />);
    expect(target).toHaveStyle({ left: '80px', top: '90px' });
  });

  it.each(['disable', 'detach', 'unmount', 'release'])('ends the drag on %s', (action) => {
    document.body.style.userSelect = 'text';
    document.body.style.webkitUserSelect = 'text';
    const onDragEnd = jest.fn();
    const onPositionChange = jest.fn();
    const props = { onDragEnd, onPositionChange };
    const { rerender, unmount } = render(<Window {...props} />);
    expect(onPositionChange).toHaveBeenCalledWith({ x: 10, y: 20 });
    fireEvent.mouseDown(screen.getByTestId('window'));
    expect(document.body.style.userSelect).toBe('none');
    if (action === 'unmount') {
      unmount();
    } else if (action === 'release') {
      fireEvent.mouseUp(document);
    } else {
      rerender(<Window {...props} enabled={action !== 'disable'} visible={action !== 'detach'} />);
    }

    expect(screen.queryByText('true')).not.toBeInTheDocument();
    expect(document.body.style.userSelect).toBe('text');
    expect(document.body.style.webkitUserSelect).toBe('text');
    expect(onDragEnd).toHaveBeenCalledTimes(1);
    fireEvent.mouseMove(document, { clientX: 120 });
    fireEvent.mouseUp(document);
    expect(onPositionChange).toHaveBeenCalledTimes(1);
    expect(onDragEnd).toHaveBeenCalledTimes(1);
  });

  it('restores selection after dragging nested windows', () => {
    function Nested() {
      const outer = useFloatingWindow();
      const inner = useFloatingWindow();
      return (
        <div ref={outer.ref}>
          <div ref={inner.ref} data-testid="inner" />
        </div>
      );
    }

    document.body.style.userSelect = 'text';
    render(<Nested />);
    fireEvent.mouseDown(screen.getByTestId('inner'));
    fireEvent.mouseUp(document);
    expect(document.body.style.userSelect).toBe('text');
  });

  it('preserves a position set on mount', () => {
    function Positioned() {
      const { ref, setPosition } = useFloatingWindow({ initialPosition: { left: 10, top: 20 } });
      useEffect(() => setPosition({ left: 90 }), [setPosition]);
      return <div ref={ref} data-testid="window" />;
    }
    render(<Positioned />);
    expect(screen.getByTestId('window')).toHaveStyle({ left: '90px', top: '20px' });
  });
});
