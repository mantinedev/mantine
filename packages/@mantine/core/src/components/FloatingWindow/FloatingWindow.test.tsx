import { createRef, useState } from 'react';
import { act, fireEvent, waitFor } from '@testing-library/react';
import { SetFloatingWindowPosition } from '@mantine/hooks';
import { render, screen, tests } from '@mantine-tests/core';
import { FloatingWindow, FloatingWindowProps, FloatingWindowStylesNames } from './FloatingWindow';

const defaultProps: FloatingWindowProps = {};

const dimensions = {
  initialWidth: 200,
  minWidth: 100,
  maxWidth: 400,
  initialHeight: 150,
  minHeight: 80,
  maxHeight: 300,
};

// jsdom does not lay out elements, so `getBoundingClientRect` is mocked to
// reflect the sizes that the component assigns to the root element
function mockRootSize(width: number, height: number, trackPosition = false) {
  return jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement
  ) {
    return {
      width: this.style.width ? parseFloat(this.style.width) : width,
      height: this.style.height ? parseFloat(this.style.height) : height,
      top: trackPosition ? parseFloat(this.style.top) || 0 : 0,
      left: trackPosition ? parseFloat(this.style.left) || 0 : 0,
      right: 0,
      bottom: 0,
      x: 0,
      y: 0,
    } as any;
  });
}

describe('@mantine/core/FloatingWindow', () => {
  tests.itSupportsSystemProps<FloatingWindowProps, FloatingWindowStylesNames>({
    component: FloatingWindow,
    props: defaultProps,
    polymorphic: true,
    children: true,
    styleProps: false, // some style props are overridden internally
    displayName: '@mantine/core/FloatingWindow',
    stylesApiSelectors: ['root'],
  });

  it('renders ResizeHandle with correct ARIA attributes', () => {
    const rect = mockRootSize(200, 150);

    render(
      <FloatingWindow dimensions={{ initialWidth: 200, minWidth: 100, maxWidth: 400 }}>
        <FloatingWindow.ResizeHandle>
          <div>handle</div>
        </FloatingWindow.ResizeHandle>
      </FloatingWindow>
    );

    const handle = screen.getByRole('separator');
    expect(handle).toHaveAttribute('aria-orientation', 'vertical');
    expect(handle).toHaveAttribute('aria-valuenow', '200');
    expect(handle).toHaveAttribute('aria-valuemin', '100');
    expect(handle).toHaveAttribute('aria-valuemax', '400');
    expect(handle).toHaveAttribute('tabindex', '0');

    rect.mockRestore();
  });

  it('renders ResizeHandle children', () => {
    render(
      <FloatingWindow dimensions={{ initialWidth: 200 }}>
        <FloatingWindow.ResizeHandle>
          <div data-testid="handle-content">grip</div>
        </FloatingWindow.ResizeHandle>
      </FloatingWindow>
    );

    expect(screen.getByTestId('handle-content')).toBeInTheDocument();
  });

  it('updates aria-valuenow on Home/End keyboard events', () => {
    const rect = mockRootSize(200, 150);

    render(
      <FloatingWindow
        dimensions={{ initialWidth: 200, minWidth: 100, maxWidth: 400 }}
        withinPortal={false}
      >
        <FloatingWindow.ResizeHandle>
          <div>handle</div>
        </FloatingWindow.ResizeHandle>
      </FloatingWindow>
    );

    const handle = screen.getByRole('separator');

    fireEvent.keyDown(handle, { key: 'End' });
    expect(handle).toHaveAttribute('aria-valuenow', '400');

    fireEvent.keyDown(handle, { key: 'Home' });
    expect(handle).toHaveAttribute('aria-valuenow', '100');

    rect.mockRestore();
  });

  it('supports height dimensions', () => {
    const rect = mockRootSize(200, 300);
    const onSizeChange = jest.fn();

    render(
      <FloatingWindow
        dimensions={{ initialHeight: 400, minHeight: 80, maxHeight: 300 }}
        onSizeChange={onSizeChange}
        withinPortal={false}
      >
        <FloatingWindow.ResizeHandle>
          <div>handle</div>
        </FloatingWindow.ResizeHandle>
      </FloatingWindow>
    );

    const root = document.querySelector<HTMLElement>('.mantine-FloatingWindow-root')!;
    expect(root.style.getPropertyValue('--floating-window-height')).toBe('300px');

    const handle = screen.getByRole('separator');
    expect(handle).toHaveAttribute('aria-orientation', 'horizontal');
    expect(handle).toHaveAttribute('aria-valuemin', '80');
    expect(handle).toHaveAttribute('aria-valuenow', '300');
    expect(handle).toHaveAttribute('aria-valuemax', '300');

    fireEvent.keyDown(handle, { key: 'ArrowLeft' });
    expect(onSizeChange).not.toHaveBeenCalled();

    fireEvent.keyDown(handle, { key: 'Home' });
    expect(root.style.height).toBe('80px');
    expect(handle).toHaveAttribute('aria-valuenow', '80');

    fireEvent.keyDown(handle, { key: 'ArrowDown' });
    expect(root.style.height).toBe('90px');
    expect(handle).toHaveAttribute('aria-valuenow', '90');

    fireEvent.keyDown(handle, { key: 'End' });
    expect(root.style.height).toBe('300px');
    expect(handle).toHaveAttribute('aria-valuenow', '300');
    expect(onSizeChange).toHaveBeenCalledTimes(3);
    expect(onSizeChange).toHaveBeenLastCalledWith({ width: 200, height: 300 });

    rect.mockRestore();
  });

  it('measures a bounds-only height in a portal and tracks the rendered size during drag', () => {
    const rect = mockRootSize(240, 160);
    const onSizeChange = jest.fn();

    render(
      <FloatingWindow
        enabled={false}
        dimensions={{ minHeight: 140, maxHeight: 200 }}
        onSizeChange={onSizeChange}
      >
        <FloatingWindow.ResizeHandle aria-label="Resize notes height" />
      </FloatingWindow>,
      undefined,
      { env: 'default' }
    );

    const handle = screen.getByRole('separator', { name: 'Resize notes height' });
    expect(handle.closest('[data-portal]')).toBeInTheDocument();
    expect(handle).toHaveAttribute('aria-valuenow', '160');
    expect(handle).toHaveAttribute('aria-valuetext', '160 px');
    expect(onSizeChange).not.toHaveBeenCalled();
    fireEvent.mouseDown(handle, { button: 0, clientX: 0, clientY: 0 });
    fireEvent.mouseMove(document, { clientX: 10, clientY: 20 });
    expect(handle).toHaveAttribute('aria-valuenow', '180');
    expect(handle).toHaveAttribute('aria-valuetext', '180 px');
    expect(onSizeChange).toHaveBeenCalledTimes(1);
    expect(onSizeChange).toHaveBeenCalledWith({ width: 240, height: 180 });
    fireEvent.mouseUp(document);

    rect.mockRestore();
  });

  it('uses the measured width before input, after parent updates and at zero', async () => {
    const rect = mockRootSize(240, 160);
    const onSizeChange = jest.fn();
    const windowAt = (width?: number) => (
      <FloatingWindow
        dimensions={{ minWidth: 0, maxWidth: 280 }}
        style={{ width }}
        onSizeChange={onSizeChange}
        withinPortal={false}
      >
        <FloatingWindow.ResizeHandle />
      </FloatingWindow>
    );
    const { rerender } = render(windowAt());
    const handle = screen.getByRole('separator');
    expect(handle).toHaveAttribute('aria-valuenow', '240');
    expect(onSizeChange).not.toHaveBeenCalled();
    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(handle).toHaveAttribute('aria-valuenow', '250');
    expect(handle).toHaveAttribute('aria-valuetext', '250 px');
    rerender(windowAt(228));
    await waitFor(() => expect(handle).toHaveAttribute('aria-valuenow', '228'));
    expect(handle).toHaveAttribute('aria-valuetext', '228 px');
    expect(onSizeChange).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(handle, { key: 'Home' });
    expect(handle).toHaveAttribute('aria-valuenow', '0');
    expect(handle).toHaveAttribute('aria-valuetext', '0 px');
    expect(onSizeChange).toHaveBeenLastCalledWith({ width: 0, height: 160 });

    rect.mockRestore();
  });

  it('tracks content sizing and changes to CSS bounds without emitting resize callbacks', () => {
    const originalResizeObserver = window.ResizeObserver;
    const observers = new Set<() => void>();
    const onSizeChange = jest.fn();
    let width = 240;
    const rect = jest
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(() => ({ width, height: 160, left: 0, top: 0 }) as DOMRect);
    const windowWith = (maxWidth: number) => (
      <FloatingWindow
        dimensions={{ minWidth: 220, maxWidth }}
        constrainToViewport={false}
        onSizeChange={onSizeChange}
        withinPortal={false}
      >
        <FloatingWindow.ResizeHandle />
      </FloatingWindow>
    );

    window.ResizeObserver = class implements ResizeObserver {
      constructor(private callback: ResizeObserverCallback) {}
      notify = () => this.callback([], this);
      observe() {
        observers.add(this.notify);
      }
      unobserve() {
        observers.delete(this.notify);
      }
      disconnect() {
        this.unobserve();
      }
    };

    try {
      const { rerender, unmount } = render(windowWith(280));
      const handle = screen.getByRole('separator');
      width = 260.5;
      act(() => observers.forEach((notify) => notify()));
      expect(handle).toHaveAttribute('aria-valuenow', '260.5');
      width = 250;
      rerender(windowWith(250));
      expect(handle).toHaveAttribute('aria-valuenow', '250');
      expect(handle).toHaveAttribute('aria-valuemax', '250');
      width = 260.5;
      rerender(windowWith(280));
      expect(handle).toHaveAttribute('aria-valuenow', '260.5');
      expect(handle).toHaveAttribute('aria-valuemax', '280');
      expect(onSizeChange).not.toHaveBeenCalled();
      unmount();
      expect(observers.size).toBe(0);
    } finally {
      window.ResizeObserver = originalResizeObserver;
      rect.mockRestore();
    }
  });

  it('tracks the width limit across movement and viewport changes', async () => {
    const rect = mockRootSize(240, 160, true);
    const onSizeChange = jest.fn();
    const viewport = Object.getOwnPropertyDescriptor(window, 'innerWidth')!;

    try {
      Object.defineProperty(window, 'innerWidth', { configurable: true, value: 600 });
      render(
        <FloatingWindow
          data-testid="window"
          initialPosition={{ left: 320, top: 90 }}
          constrainOffset={10}
          dimensions={{ initialWidth: 240, minWidth: 220, maxWidth: 400 }}
          onSizeChange={onSizeChange}
          withinPortal={false}
        >
          <FloatingWindow.ResizeHandle />
        </FloatingWindow>
      );

      const handle = screen.getByRole('separator');
      await waitFor(() => expect(handle).toHaveAttribute('aria-valuemax', '270'));
      fireEvent.keyDown(handle, { key: 'End' });
      expect(handle).toHaveAttribute('aria-valuenow', '270');
      Object.defineProperty(window, 'innerWidth', { configurable: true, value: 640 });
      fireEvent(window, new Event('resize'));
      expect(handle).toHaveAttribute('aria-valuemax', '310');
      fireEvent.keyDown(screen.getByTestId('window'), { key: 'ArrowLeft' });
      await waitFor(() => expect(handle).toHaveAttribute('aria-valuemax', '320'));
      expect(onSizeChange).toHaveBeenCalledTimes(1);
      fireEvent.keyDown(handle, { key: 'End' });
      expect(handle).toHaveAttribute('aria-valuenow', '320');
      expect(onSizeChange).toHaveBeenLastCalledWith({ width: 320, height: 160 });

      Object.defineProperty(window, 'innerWidth', { configurable: true, value: 260 });
      fireEvent(window, new Event('resize'));
      expect(handle).toHaveAttribute('aria-valuenow', '320');
      expect(handle).toHaveAttribute('aria-valuemax', '320');
      expect(onSizeChange).toHaveBeenCalledTimes(2);
      fireEvent.keyDown(handle, { key: 'End' });
      expect(handle).toHaveAttribute('aria-valuenow', '240');
      expect(handle).toHaveAttribute('aria-valuemax', '240');
      expect(onSizeChange).toHaveBeenLastCalledWith({ width: 240, height: 160 });
    } finally {
      Object.defineProperty(window, 'innerWidth', viewport);
      rect.mockRestore();
    }
  });

  it('keeps End at the current height when only the viewport limits growth', async () => {
    const rect = mockRootSize(240, 160, true);
    const onSizeChange = jest.fn();
    const windowWith = (constrainToViewport: boolean) => (
      <FloatingWindow
        initialPosition={{ left: 40, top: 90 }}
        constrainToViewport={constrainToViewport}
        constrainOffset={10}
        dimensions={{ minHeight: 140 }}
        onSizeChange={onSizeChange}
        withinPortal={false}
      >
        <FloatingWindow.ResizeHandle />
      </FloatingWindow>
    );

    const { rerender } = render(windowWith(true));
    const handle = screen.getByRole('separator');
    await waitFor(() =>
      expect(handle).toHaveAttribute('aria-valuemax', String(window.innerHeight - 100))
    );
    expect(handle).toHaveAttribute('aria-valuenow', '160');
    fireEvent.keyDown(handle, { key: 'End' });
    expect(onSizeChange).toHaveBeenCalledWith({ width: 240, height: 160 });
    rerender(windowWith(false));
    expect(handle).not.toHaveAttribute('aria-valuemax');
    expect(handle).toHaveAttribute('aria-valuemin', '140');
    expect(handle).toHaveAttribute('aria-valuenow', '160');
    fireEvent.keyDown(handle, { key: 'ArrowDown' });
    expect(onSizeChange).toHaveBeenLastCalledWith({ width: 240, height: 170 });
    expect(handle).toHaveAttribute('aria-valuenow', '170');
    expect(handle).not.toHaveAttribute('aria-valuemax');

    rect.mockRestore();
  });

  it('switches between measured limits and explicit bounds matching the dimension props', () => {
    const rect = mockRootSize(240, 160);
    const limit = window.innerWidth - 270;
    const windowWith = (custom: boolean) => (
      <FloatingWindow
        enabled={false}
        constrainOffset={limit}
        dimensions={{ minWidth: 250, maxWidth: 400 }}
        withinPortal={false}
      >
        <FloatingWindow.ResizeHandle
          {...(custom && { 'aria-valuemin': 250, 'aria-valuenow': 300, 'aria-valuemax': 400 })}
        />
      </FloatingWindow>
    );

    try {
      const { rerender } = render(windowWith(false));
      const handle = screen.getByRole('separator');
      expect(handle).toHaveAttribute('aria-valuemin', '240');
      expect(handle).toHaveAttribute('aria-valuemax', '270');
      rerender(windowWith(true));
      expect(handle).toHaveAttribute('aria-valuemin', '250');
      expect(handle).toHaveAttribute('aria-valuenow', '300');
      expect(handle).toHaveAttribute('aria-valuemax', '400');
      rerender(windowWith(false));
      expect(handle).toHaveAttribute('aria-valuemin', '240');
      expect(handle).toHaveAttribute('aria-valuenow', '240');
      expect(handle).toHaveAttribute('aria-valuemax', '270');
    } finally {
      rect.mockRestore();
    }
  });

  it('does not replace a supplied range or value text with pixel measurements', () => {
    const rect = mockRootSize(240, 160);
    const onSizeChange = jest.fn();
    render(
      <FloatingWindow
        dimensions={{ initialWidth: 240, minWidth: 220, maxWidth: 280 }}
        onSizeChange={onSizeChange}
        withinPortal={false}
      >
        <FloatingWindow.ResizeHandle
          aria-valuemin={22}
          aria-valuenow={24}
          aria-valuemax={28}
          aria-valuetext="24 columns"
        />
      </FloatingWindow>
    );

    const handle = screen.getByRole('separator');
    expect(handle).toHaveAttribute('aria-valuenow', '24');
    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(onSizeChange).toHaveBeenCalledWith({ width: 250, height: 160 });
    expect(handle).toHaveAttribute('aria-valuemin', '22');
    expect(handle).toHaveAttribute('aria-valuenow', '24');
    expect(handle).toHaveAttribute('aria-valuemax', '28');
    expect(handle).toHaveAttribute('aria-valuetext', '24 columns');

    rect.mockRestore();
  });

  it('calls onResizeStart and onResizeEnd when the handle is dragged', () => {
    const onResizeStart = jest.fn();
    const onResizeEnd = jest.fn();

    render(
      <FloatingWindow
        dimensions={dimensions}
        onResizeStart={onResizeStart}
        onResizeEnd={onResizeEnd}
        withinPortal={false}
      >
        <FloatingWindow.ResizeHandle>
          <div>handle</div>
        </FloatingWindow.ResizeHandle>
      </FloatingWindow>
    );

    const handle = screen.getByRole('separator');

    fireEvent.mouseDown(handle, { button: 0, clientX: 0, clientY: 0 });
    expect(onResizeStart).toHaveBeenCalledTimes(1);
    expect(onResizeEnd).not.toHaveBeenCalled();

    fireEvent.mouseUp(document);
    expect(onResizeEnd).toHaveBeenCalledTimes(1);
  });

  it('does not call resize callbacks for non-left mouse button', () => {
    const onResizeStart = jest.fn();
    const onResizeEnd = jest.fn();

    render(
      <FloatingWindow
        dimensions={dimensions}
        onResizeStart={onResizeStart}
        onResizeEnd={onResizeEnd}
        withinPortal={false}
      >
        <FloatingWindow.ResizeHandle>
          <div>handle</div>
        </FloatingWindow.ResizeHandle>
      </FloatingWindow>
    );

    fireEvent.mouseDown(screen.getByRole('separator'), { button: 1 });
    fireEvent.mouseUp(document);

    expect(onResizeStart).not.toHaveBeenCalled();
    expect(onResizeEnd).not.toHaveBeenCalled();
  });

  it('calls onSizeChange with clamped dimensions while resizing', () => {
    const onSizeChange = jest.fn();
    const rect = mockRootSize(200, 150);

    render(
      <FloatingWindow dimensions={dimensions} onSizeChange={onSizeChange} withinPortal={false}>
        <FloatingWindow.ResizeHandle>
          <div>handle</div>
        </FloatingWindow.ResizeHandle>
      </FloatingWindow>
    );

    const handle = screen.getByRole('separator');

    fireEvent.mouseDown(handle, { button: 0, clientX: 0, clientY: 0 });
    fireEvent.mouseMove(document, { clientX: 50, clientY: 40 });
    expect(onSizeChange).toHaveBeenLastCalledWith({ width: 250, height: 190 });

    fireEvent.mouseMove(document, { clientX: 1000, clientY: 1000 });
    expect(onSizeChange).toHaveBeenLastCalledWith({ width: 400, height: 300 });

    fireEvent.mouseMove(document, { clientX: -1000, clientY: -1000 });
    expect(onSizeChange).toHaveBeenLastCalledWith({ width: 100, height: 80 });

    fireEvent.mouseUp(document);
    rect.mockRestore();
  });

  it('measures the axis that is not resizable after the resize is applied', () => {
    const onSizeChange = jest.fn();
    const rect = jest
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: HTMLElement) {
        const width = parseFloat(this.style.width) || 200;
        return { width, height: width < 200 ? 300 : 100, top: 0, left: 0 } as any;
      });

    render(
      <FloatingWindow
        dimensions={{ initialWidth: 200, minWidth: 100, maxWidth: 400 }}
        onSizeChange={onSizeChange}
        withinPortal={false}
      >
        <FloatingWindow.ResizeHandle>
          <div>handle</div>
        </FloatingWindow.ResizeHandle>
      </FloatingWindow>
    );

    fireEvent.mouseDown(screen.getByRole('separator'), { button: 0, clientX: 0, clientY: 0 });
    fireEvent.mouseMove(document, { clientX: -50, clientY: 0 });

    expect(onSizeChange).toHaveBeenLastCalledWith({ width: 150, height: 300 });

    fireEvent.mouseUp(document);
    rect.mockRestore();
  });

  it('calls onSizeChange on keyboard resize', () => {
    const onSizeChange = jest.fn();
    const rect = mockRootSize(200, 150);

    render(
      <FloatingWindow dimensions={dimensions} onSizeChange={onSizeChange} withinPortal={false}>
        <FloatingWindow.ResizeHandle>
          <div>handle</div>
        </FloatingWindow.ResizeHandle>
      </FloatingWindow>
    );

    const handle = screen.getByRole('separator');

    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(onSizeChange).toHaveBeenLastCalledWith({ width: 210, height: 150 });
    expect(handle).toHaveAttribute('aria-description', '210 × 150 px');

    fireEvent.keyDown(handle, { key: 'ArrowDown' });
    expect(onSizeChange).toHaveBeenLastCalledWith({ width: 210, height: 160 });
    expect(handle).toHaveAttribute('aria-valuenow', '210');
    expect(handle).toHaveAttribute('aria-description', '210 × 160 px');
    expect(handle).not.toHaveAttribute('aria-orientation');

    fireEvent.keyDown(handle, { key: 'End' });
    expect(onSizeChange).toHaveBeenLastCalledWith({ width: 400, height: 300 });
    expect(handle).toHaveAttribute('aria-description', '400 × 300 px');

    onSizeChange.mockClear();
    fireEvent.keyDown(handle, { key: 'Enter' });
    expect(onSizeChange).not.toHaveBeenCalled();

    rect.mockRestore();
  });

  it('updates the two-axis description from the measured window without emitting resize events', () => {
    const rect = mockRootSize(200, 150);
    const onSizeChange = jest.fn();
    try {
      render(
        <FloatingWindow dimensions={dimensions} onSizeChange={onSizeChange} data-testid="window">
          <FloatingWindow.ResizeHandle />
        </FloatingWindow>
      );
      const root = screen.getByTestId('window');
      const handle = screen.getByRole('separator');
      expect(handle).toHaveAttribute('aria-description', '200 × 150 px');

      root.style.height = '172.75px';
      handle.focus();
      expect(handle).toHaveAttribute('aria-description', '200 × 173 px');
      handle.blur();
      root.style.width = '225px';
      handle.focus();
      expect(handle).not.toHaveAttribute('aria-description');
      expect(onSizeChange).not.toHaveBeenCalled();

      fireEvent.keyDown(handle, { key: 'ArrowRight' });
      expect(handle).toHaveAttribute('aria-description', '235 × 173 px');
      expect(onSizeChange).toHaveBeenCalledWith({ width: 235, height: 172.75 });
    } finally {
      rect.mockRestore();
    }
  });

  it('yields measured pixel values to authored text, help and custom ranges while focused', () => {
    const rect = mockRootSize(240.5, 160);
    const windowWith = (props: React.ComponentProps<typeof FloatingWindow.ResizeHandle>) => (
      <FloatingWindow dimensions={{ minWidth: 220, maxWidth: 280 }} withinPortal={false}>
        <span id="help">Resize the preview</span>
        <FloatingWindow.ResizeHandle {...props} />
      </FloatingWindow>
    );

    try {
      const { rerender } = render(windowWith({}));
      const handle = screen.getByRole('separator');
      handle.focus();
      expect(handle).toHaveAttribute('aria-valuetext', '240.5 px');
      rerender(windowWith({ 'aria-valuetext': '240.5 px' }));
      fireEvent.keyDown(handle, { key: 'ArrowRight' });
      expect(handle).toHaveAttribute('aria-valuenow', '250.5');
      expect(handle).toHaveAttribute('aria-valuetext', '240.5 px');
      rerender(windowWith({}));
      expect(handle).toHaveAttribute('aria-valuetext', '250.5 px');
      rerender(windowWith({ 'aria-describedby': 'help' }));
      expect(handle).not.toHaveAttribute('aria-valuetext');
      expect(handle).toHaveAccessibleDescription('Resize the preview');
      rerender(windowWith({ 'aria-valuemin': 0, 'aria-valuenow': 50, 'aria-valuemax': 100 }));
      expect(handle).not.toHaveAttribute('aria-valuetext');
      expect(handle).toHaveAttribute('aria-valuenow', '50');
      rerender(windowWith({}));
      expect(handle).toHaveFocus();
      expect(handle).toHaveAttribute('aria-valuetext', '250.5 px');
    } finally {
      rect.mockRestore();
    }
  });

  it('yields the size description to authored help and custom ranges while focused', () => {
    const rect = mockRootSize(200, 150);
    const windowWith = (props: React.ComponentProps<typeof FloatingWindow.ResizeHandle>) => (
      <FloatingWindow dimensions={dimensions} withinPortal={false}>
        <span id="help">Resize the preview</span>
        <FloatingWindow.ResizeHandle {...props} />
      </FloatingWindow>
    );

    try {
      const { rerender } = render(windowWith({}));
      const handle = screen.getByRole('separator');
      handle.focus();
      expect(handle).toHaveAttribute('aria-description', '200 × 150 px');
      rerender(windowWith({ 'aria-description': '200 × 150 px' }));
      fireEvent.keyDown(handle, { key: 'ArrowDown' });
      expect(handle).toHaveAttribute('aria-description', '200 × 150 px');
      rerender(windowWith({}));
      expect(handle).toHaveAttribute('aria-description', '200 × 160 px');
      rerender(windowWith({ 'aria-describedby': 'help' }));
      expect(handle).not.toHaveAttribute('aria-description');
      expect(handle).toHaveAccessibleDescription('Resize the preview');
      rerender(windowWith({ 'aria-valuetext': 'Medium' }));
      fireEvent.keyDown(handle, { key: 'ArrowRight' });
      expect(handle).not.toHaveAttribute('aria-description');
      expect(handle).toHaveAttribute('aria-valuetext', 'Medium');
      rerender(windowWith({ 'aria-valuemin': 0, 'aria-valuenow': 50, 'aria-valuemax': 100 }));
      expect(handle).not.toHaveAttribute('aria-description');
      expect(handle).toHaveAttribute('aria-valuenow', '50');
      rerender(windowWith({}));
      expect(handle).toHaveFocus();
      expect(handle).toHaveAttribute('aria-description', '210 × 160 px');
    } finally {
      rect.mockRestore();
    }
  });

  it('does not call resize callbacks when dimensions are not configured', () => {
    const onSizeChange = jest.fn();
    const onResizeStart = jest.fn();
    const onResizeEnd = jest.fn();

    render(
      <FloatingWindow
        onSizeChange={onSizeChange}
        onResizeStart={onResizeStart}
        onResizeEnd={onResizeEnd}
        withinPortal={false}
      >
        <FloatingWindow.ResizeHandle>
          <div>handle</div>
        </FloatingWindow.ResizeHandle>
      </FloatingWindow>
    );

    const handle = screen.getByRole('separator');

    fireEvent.mouseDown(handle, { button: 0, clientX: 0, clientY: 0 });
    fireEvent.mouseMove(document, { clientX: 50, clientY: 40 });
    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    fireEvent.mouseUp(document);

    expect(onSizeChange).not.toHaveBeenCalled();
    expect(onResizeStart).not.toHaveBeenCalled();
    expect(onResizeEnd).not.toHaveBeenCalled();
  });

  it('keeps resizing when onSizeChange triggers a state update', () => {
    const rect = mockRootSize(200, 150);

    function Wrapper() {
      const [size, setSize] = useState({ width: 0, height: 0 });
      return (
        <FloatingWindow
          dimensions={{ initialWidth: 200, initialHeight: 150 }}
          onSizeChange={setSize}
          withinPortal={false}
        >
          <span data-testid="size">{`${size.width}x${size.height}`}</span>
          <FloatingWindow.ResizeHandle>
            <div>handle</div>
          </FloatingWindow.ResizeHandle>
        </FloatingWindow>
      );
    }

    render(<Wrapper />);

    fireEvent.mouseDown(screen.getByRole('separator'), { button: 0, clientX: 0, clientY: 0 });
    fireEvent.mouseMove(document, { clientX: 10, clientY: 10 });
    expect(screen.getByTestId('size')).toHaveTextContent('210x160');

    fireEvent.mouseMove(document, { clientX: 80, clientY: 90 });
    expect(screen.getByTestId('size')).toHaveTextContent('280x240');

    fireEvent.mouseUp(document);
    rect.mockRestore();
  });

  it('calls the latest resize callbacks after a re-render', () => {
    const first = jest.fn();
    const second = jest.fn();

    function Wrapper() {
      const [swapped, setSwapped] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setSwapped(true)}>
            swap
          </button>
          <FloatingWindow
            dimensions={dimensions}
            onResizeStart={swapped ? second : first}
            withinPortal={false}
          >
            <FloatingWindow.ResizeHandle>
              <div>handle</div>
            </FloatingWindow.ResizeHandle>
          </FloatingWindow>
        </>
      );
    }

    render(<Wrapper />);

    fireEvent.click(screen.getByText('swap'));
    fireEvent.mouseDown(screen.getByRole('separator'), { button: 0, clientX: 0, clientY: 0 });
    fireEvent.mouseUp(document);

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  it('keeps aria-valuenow in sync with the resized width after a re-render', () => {
    const rect = mockRootSize(200, 150);

    function Wrapper() {
      const [, setSize] = useState({ width: 0, height: 0 });
      return (
        <FloatingWindow dimensions={dimensions} onSizeChange={setSize} withinPortal={false}>
          <FloatingWindow.ResizeHandle>
            <div>handle</div>
          </FloatingWindow.ResizeHandle>
        </FloatingWindow>
      );
    }

    render(<Wrapper />);

    const handle = screen.getByRole('separator');
    expect(handle).toHaveAttribute('aria-valuenow', '200');

    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(handle).toHaveAttribute('aria-valuenow', '210');

    rect.mockRestore();
  });

  it('finishes an active resize on unmount', () => {
    const onResizeEnd = jest.fn();

    const { unmount } = render(
      <FloatingWindow dimensions={dimensions} onResizeEnd={onResizeEnd} withinPortal={false}>
        <FloatingWindow.ResizeHandle>
          <div>handle</div>
        </FloatingWindow.ResizeHandle>
      </FloatingWindow>
    );

    fireEvent.mouseDown(screen.getByRole('separator'), { button: 0, clientX: 0, clientY: 0 });
    expect(document.body.style.userSelect).toBe('none');

    unmount();

    expect(onResizeEnd).toHaveBeenCalledTimes(1);
    expect(document.body.style.userSelect).toBe('');
  });

  it('does not reset aria-valuenow to the initial width when dimension bounds change', () => {
    const rect = mockRootSize(200, 150);

    function Wrapper() {
      const [maxWidth, setMaxWidth] = useState(400);
      return (
        <>
          <button type="button" onClick={() => setMaxWidth(600)}>
            widen
          </button>
          <FloatingWindow dimensions={{ ...dimensions, maxWidth }} withinPortal={false}>
            <FloatingWindow.ResizeHandle>
              <div>handle</div>
            </FloatingWindow.ResizeHandle>
          </FloatingWindow>
        </>
      );
    }

    render(<Wrapper />);

    const handle = screen.getByRole('separator');
    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(handle).toHaveAttribute('aria-valuenow', '210');

    fireEvent.click(screen.getByText('widen'));

    expect(handle).toHaveAttribute('aria-valuenow', '210');
    expect(handle).toHaveAttribute('aria-valuemax', '600');

    rect.mockRestore();
  });

  it('switches from two axes to the remaining measured axis without moving focus', () => {
    const rect = mockRootSize(200, 150);
    const onSizeChange = jest.fn();
    const windowWith = (config?: FloatingWindowProps['dimensions']) => (
      <FloatingWindow dimensions={config} onSizeChange={onSizeChange} withinPortal={false}>
        <FloatingWindow.ResizeHandle />
      </FloatingWindow>
    );
    const { rerender } = render(windowWith(dimensions));
    const handle = screen.getByRole('separator');
    handle.focus();
    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(handle).toHaveAttribute('aria-valuenow', '210');
    expect(handle).toHaveAttribute('aria-description', '210 × 150 px');

    rerender(windowWith({ initialHeight: 150, minHeight: 80, maxHeight: 300 }));
    expect(handle).toHaveFocus();
    expect(handle).not.toHaveAttribute('aria-description');
    expect(handle).toHaveAttribute('aria-valuetext', '150 px');
    expect(handle).toHaveAttribute('aria-orientation', 'horizontal');
    expect(handle).toHaveAttribute('aria-valuemin', '80');
    expect(handle).toHaveAttribute('aria-valuenow', '150');
    expect(handle).toHaveAttribute('aria-valuemax', '300');
    fireEvent.keyDown(handle, { key: 'ArrowLeft' });
    expect(onSizeChange).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(handle, { key: 'ArrowDown' });
    expect(handle).toHaveAttribute('aria-valuenow', '160');

    rerender(windowWith({ initialWidth: 190, minWidth: 100, maxWidth: 400 }));
    expect(handle).toHaveFocus();
    expect(handle).toHaveAttribute('aria-orientation', 'vertical');
    expect(handle).toHaveAttribute('aria-valuemin', '100');
    expect(handle).toHaveAttribute('aria-valuenow', '210');
    expect(handle).toHaveAttribute('aria-valuemax', '400');
    expect(handle).toHaveAttribute('aria-valuetext', '210 px');
    expect(onSizeChange).toHaveBeenCalledTimes(2);

    rerender(windowWith());
    expect(handle).toHaveFocus();
    expect(handle).toHaveAttribute('aria-disabled', 'true');
    expect(handle).not.toHaveAttribute('aria-valuetext');
    expect(handle).not.toHaveAttribute('aria-valuemin');
    expect(handle).not.toHaveAttribute('aria-valuenow');
    expect(handle).not.toHaveAttribute('aria-valuemax');
    expect(handle).not.toHaveAttribute('aria-orientation');
    expect(fireEvent.keyDown(handle, { key: 'ArrowLeft' })).toBe(true);
    expect(onSizeChange).toHaveBeenCalledTimes(2);

    rerender(windowWith({ minWidth: 0, maxWidth: 400 }));
    expect(handle).toHaveFocus();
    expect(handle).not.toHaveAttribute('aria-disabled');
    fireEvent.keyDown(handle, { key: 'ArrowLeft' });
    expect(onSizeChange).toHaveBeenCalledTimes(3);

    rect.mockRestore();
  });

  it('preserves explicit availability and range metadata when resizing is unavailable', () => {
    render(
      <FloatingWindow withinPortal={false} dimensions={{}}>
        <FloatingWindow.ResizeHandle
          aria-label="Panel size"
          aria-disabled={false}
          aria-valuenow={55}
          tabIndex={-1}
        />
      </FloatingWindow>
    );

    const handle = screen.getByRole('separator', { name: 'Panel size' });
    expect(handle).toHaveAttribute('aria-disabled', 'false');
    expect(handle).toHaveAttribute('aria-valuenow', '55');
    expect(handle).toHaveAttribute('tabindex', '-1');
  });

  it('finishes an active resize on touchcancel', () => {
    const onResizeEnd = jest.fn();

    render(
      <FloatingWindow dimensions={dimensions} onResizeEnd={onResizeEnd} withinPortal={false}>
        <FloatingWindow.ResizeHandle>
          <div>handle</div>
        </FloatingWindow.ResizeHandle>
      </FloatingWindow>
    );

    fireEvent.touchStart(screen.getByRole('separator'), {
      touches: [{ clientX: 0, clientY: 0 }],
    });
    expect(document.body.style.userSelect).toBe('none');

    fireEvent.touchCancel(document);

    expect(onResizeEnd).toHaveBeenCalledTimes(1);
    expect(document.body.style.userSelect).toBe('');
  });

  it('keeps dragging when onPositionChange triggers a state update', () => {
    function Wrapper() {
      const [pos, setPos] = useState({ x: 0, y: 0 });
      return (
        <FloatingWindow withinPortal={false} onPositionChange={setPos} data-testid="window">
          <span data-testid="position">{`${pos.x},${pos.y}`}</span>
        </FloatingWindow>
      );
    }

    render(<Wrapper />);

    fireEvent.mouseDown(screen.getByTestId('window'), { button: 0, clientX: 0, clientY: 0 });
    fireEvent.mouseMove(document, { clientX: 50, clientY: 60 });
    expect(screen.getByTestId('position')).toHaveTextContent('50,60');

    fireEvent.mouseMove(document, { clientX: 120, clientY: 140 });
    expect(screen.getByTestId('position')).toHaveTextContent('120,140');

    fireEvent.mouseUp(document);
  });

  it('sets data-dragging while the window is dragged', () => {
    render(<FloatingWindow withinPortal={false} data-testid="window" />);
    const root = screen.getByTestId('window');
    expect(root).not.toHaveAttribute('data-dragging');

    fireEvent.mouseDown(root, { button: 0, clientX: 0, clientY: 0 });
    expect(root).toHaveAttribute('data-dragging');

    fireEvent.mouseUp(document);
    expect(root).not.toHaveAttribute('data-dragging');
  });

  it('removes document move listeners after the drag ends', () => {
    const addEventListener = jest.spyOn(document, 'addEventListener');
    render(<FloatingWindow withinPortal={false} data-testid="window" />);

    fireEvent.mouseDown(screen.getByTestId('window'), { button: 0, clientX: 0, clientY: 0 });
    const moveListener = addEventListener.mock.calls.find(([type]) => type === 'touchmove');
    const signal = (moveListener?.[2] as AddEventListenerOptions).signal!;
    expect(signal.aborted).toBe(false);

    fireEvent.mouseUp(document);
    expect(signal.aborted).toBe(true);
    addEventListener.mockRestore();
  });

  it('restricts movement to the given axis', () => {
    const onPositionChange = jest.fn();
    render(
      <FloatingWindow
        withinPortal={false}
        axis="x"
        initialPosition={{ top: 10, left: 10 }}
        onPositionChange={onPositionChange}
        data-testid="window"
      />
    );

    fireEvent.mouseDown(screen.getByTestId('window'), { button: 0, clientX: 0, clientY: 0 });
    fireEvent.mouseMove(document, { clientX: 50, clientY: 60 });
    expect(onPositionChange).toHaveBeenLastCalledWith({ x: 50, y: 10 });
    fireEvent.mouseUp(document);
  });

  it('starts dragging only from dragHandleSelector and not from excludeDragHandleSelector', () => {
    const onDragStart = jest.fn();
    render(
      <FloatingWindow
        withinPortal={false}
        dragHandleSelector="[data-handle]"
        excludeDragHandleSelector="[data-exclude]"
        onDragStart={onDragStart}
      >
        <div data-handle>
          handle
          <button type="button" data-exclude>
            excluded
          </button>
        </div>
        <div>body</div>
      </FloatingWindow>
    );

    fireEvent.mouseDown(screen.getByText('body'), { button: 0 });
    fireEvent.mouseDown(screen.getByText('excluded'), { button: 0 });
    expect(onDragStart).not.toHaveBeenCalled();

    fireEvent.mouseDown(screen.getByText('handle'), { button: 0 });
    expect(onDragStart).toHaveBeenCalledTimes(1);
    fireEvent.mouseUp(document);
  });

  it('sets position with setPositionRef', () => {
    const setPositionRef =
      createRef<SetFloatingWindowPosition>() as React.RefObject<SetFloatingWindowPosition | null>;
    const onPositionChange = jest.fn();
    render(
      <FloatingWindow
        withinPortal={false}
        constrainToViewport={false}
        setPositionRef={setPositionRef}
        onPositionChange={onPositionChange}
        data-testid="window"
      />
    );

    act(() => setPositionRef.current!({ top: 40, left: 30 }));
    expect(onPositionChange).toHaveBeenLastCalledWith({ x: 30, y: 40 });
    expect(screen.getByTestId('window')).toHaveStyle({ left: '30px', top: '40px' });
  });

  it('calls onPositionChange with the initial position', () => {
    const onPositionChange = jest.fn();
    render(
      <FloatingWindow
        withinPortal={false}
        initialPosition={{ top: 20, left: 15 }}
        onPositionChange={onPositionChange}
      />
    );
    expect(onPositionChange).toHaveBeenCalledWith({ x: 15, y: 20 });
  });

  it('moves the focused window with arrow keys', () => {
    const onPositionChange = jest.fn();
    render(
      <FloatingWindow
        withinPortal={false}
        constrainToViewport={false}
        initialPosition={{ top: 100, left: 100 }}
        onPositionChange={onPositionChange}
        data-testid="window"
      >
        <input aria-label="inner" />
      </FloatingWindow>
    );

    const root = screen.getByTestId('window');
    expect(root).toHaveAttribute('tabindex', '0');

    fireEvent.keyDown(root, { key: 'ArrowRight' });
    expect(onPositionChange).toHaveBeenLastCalledWith({ x: 110, y: 100 });

    fireEvent.keyDown(root, { key: 'ArrowDown', shiftKey: true });
    expect(onPositionChange).toHaveBeenLastCalledWith({ x: 110, y: 150 });

    onPositionChange.mockClear();
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'ArrowLeft' });
    expect(onPositionChange).not.toHaveBeenCalled();
  });

  it('is not focusable and does not move with keyboard when enabled is false', () => {
    const onPositionChange = jest.fn();
    render(
      <FloatingWindow
        withinPortal={false}
        enabled={false}
        onPositionChange={onPositionChange}
        data-testid="window"
      />
    );

    const root = screen.getByTestId('window');
    expect(root).not.toHaveAttribute('tabindex');
    onPositionChange.mockClear();
    fireEvent.keyDown(root, { key: 'ArrowRight' });
    expect(onPositionChange).not.toHaveBeenCalled();
  });

  it('applies dimension bounds without initial size', () => {
    render(
      <FloatingWindow
        withinPortal={false}
        dimensions={{ minWidth: 300, maxWidth: 500, minHeight: 100, maxHeight: 200 }}
        data-testid="window"
      />
    );

    const root = screen.getByTestId('window');
    expect(root.style.getPropertyValue('--floating-window-min-width')).toBe('300px');
    expect(root.style.getPropertyValue('--floating-window-max-width')).toBe('500px');
    expect(root.style.getPropertyValue('--floating-window-min-height')).toBe('100px');
    expect(root.style.getPropertyValue('--floating-window-max-height')).toBe('200px');
  });

  it('keeps dragging when the position is persisted to initialPosition', () => {
    const onDragEnd = jest.fn();

    function Wrapper() {
      const [pos, setPos] = useState({ x: 50, y: 50 });
      return (
        <FloatingWindow
          withinPortal={false}
          initialPosition={{ left: pos.x, top: pos.y }}
          onPositionChange={setPos}
          onDragEnd={onDragEnd}
          data-testid="window"
        />
      );
    }

    render(<Wrapper />);
    const root = screen.getByTestId('window');

    fireEvent.mouseDown(root, { button: 0, clientX: 0, clientY: 0 });
    fireEvent.mouseMove(document, { clientX: 70, clientY: 50 });
    fireEvent.mouseMove(document, { clientX: 170, clientY: 50 });
    expect(root.style.left).toBe('170px');

    fireEvent.mouseUp(document);
    expect(root).not.toHaveAttribute('data-dragging');
    expect(document.body.style.userSelect).toBe('');
    expect(onDragEnd).toHaveBeenCalledTimes(1);
  });

  it('does not move the window when initialPosition changes after mount', () => {
    function Wrapper() {
      const [left, setLeft] = useState(20);
      return (
        <>
          <button type="button" onClick={() => setLeft(200)}>
            move
          </button>
          <FloatingWindow
            withinPortal={false}
            initialPosition={{ left, top: 20 }}
            data-testid="window"
          />
        </>
      );
    }

    render(<Wrapper />);
    fireEvent.click(screen.getByText('move'));
    expect(screen.getByTestId('window').style.left).toBe('20px');
  });

  it('keeps dragging with the new axis when axis changes mid-drag', () => {
    const onDragEnd = jest.fn();

    function Wrapper() {
      const [axis, setAxis] = useState<'x' | 'y' | undefined>(undefined);
      return (
        <>
          <button type="button" onClick={() => setAxis('x')}>
            axis
          </button>
          <FloatingWindow
            withinPortal={false}
            axis={axis}
            initialPosition={{ left: 20, top: 20 }}
            onDragEnd={onDragEnd}
            data-testid="window"
          />
        </>
      );
    }

    render(<Wrapper />);
    const root = screen.getByTestId('window');

    fireEvent.mouseDown(root, { button: 0, clientX: 0, clientY: 0 });
    fireEvent.click(screen.getByText('axis'));
    fireEvent.mouseMove(document, { clientX: 100, clientY: 100 });
    expect(root.style.left).toBe('100px');
    expect(root.style.top).toBe('20px');

    fireEvent.mouseUp(document);
    expect(root).not.toHaveAttribute('data-dragging');
    expect(document.body.style.userSelect).toBe('');
    expect(onDragEnd).toHaveBeenCalledTimes(1);
  });

  it('applies excludeDragHandleSelector changes after mount', () => {
    const onDragStart = jest.fn();

    function Wrapper() {
      const [exclude, setExclude] = useState<string | undefined>(undefined);
      return (
        <>
          <button type="button" onClick={() => setExclude('[data-exclude]')}>
            exclude
          </button>
          <FloatingWindow
            withinPortal={false}
            excludeDragHandleSelector={exclude}
            onDragStart={onDragStart}
          >
            <span data-exclude>excluded</span>
          </FloatingWindow>
        </>
      );
    }

    render(<Wrapper />);
    fireEvent.click(screen.getByText('exclude'));
    fireEvent.mouseDown(screen.getByText('excluded'), { button: 0 });
    expect(onDragStart).not.toHaveBeenCalled();
  });

  it('finishes an active drag on unmount', () => {
    const onDragEnd = jest.fn();
    const { unmount } = render(
      <FloatingWindow withinPortal={false} onDragEnd={onDragEnd} data-testid="window" />
    );

    fireEvent.mouseDown(screen.getByTestId('window'), { button: 0, clientX: 0, clientY: 0 });
    expect(document.body.style.userSelect).toBe('none');

    unmount();
    expect(document.body.style.userSelect).toBe('');
    expect(onDragEnd).toHaveBeenCalledTimes(1);
  });

  it('throws error when ResizeHandle is used outside FloatingWindow', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});

    expect(() =>
      render(
        <FloatingWindow.ResizeHandle>
          <div>handle</div>
        </FloatingWindow.ResizeHandle>
      )
    ).toThrow('FloatingWindow.ResizeHandle must be used within FloatingWindow');

    spy.mockRestore();
  });
});
