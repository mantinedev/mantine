import { act, render, renderHook, screen } from '@testing-library/react';
import { useFullscreenDocument, useFullscreenElement } from './use-fullscreen';

let fullscreenElement: Element | null = null;

function enterFullscreen(element: HTMLElement) {
  fullscreenElement = element;
  act(() => {
    element.dispatchEvent(new Event('fullscreenchange', { bubbles: true }));
  });
}

function Test({ target = 'first' }: { target?: 'first' | 'second' | null }) {
  const { ref, fullscreen } = useFullscreenElement();
  return (
    <>
      {target && <div key={target} ref={ref} data-testid={target} />}
      <output>{String(fullscreen)}</output>
    </>
  );
}

function InlineRefTest() {
  const { ref, fullscreen } = useFullscreenElement();
  return (
    <>
      <div ref={(node) => ref(node)} data-testid="first" />
      <output>{String(fullscreen)}</output>
    </>
  );
}

describe('@mantine/hooks/use-fullscreen', () => {
  beforeEach(() => {
    fullscreenElement = null;
    Object.defineProperty(document, 'fullscreenElement', {
      configurable: true,
      get: () => fullscreenElement,
    });
  });

  afterEach(() => {
    delete (document as any).fullscreenElement;
  });

  it('updates fullscreen state when target enters and exits fullscreen', () => {
    render(<Test />);
    const target = screen.getByTestId('first');
    expect(screen.getByRole('status')).toHaveTextContent('false');

    enterFullscreen(target);
    expect(screen.getByRole('status')).toHaveTextContent('true');

    fullscreenElement = null;
    act(() => {
      target.dispatchEvent(new Event('fullscreenchange', { bubbles: true }));
    });
    expect(screen.getByRole('status')).toHaveTextContent('false');
  });

  it('resets fullscreen state when target is removed', () => {
    const { rerender } = render(<Test />);
    enterFullscreen(screen.getByTestId('first'));
    expect(screen.getByRole('status')).toHaveTextContent('true');

    rerender(<Test target={null} />);
    expect(screen.getByRole('status')).toHaveTextContent('false');
  });

  it('resets fullscreen state when target is replaced', () => {
    const { rerender } = render(<Test />);
    enterFullscreen(screen.getByTestId('first'));
    expect(screen.getByRole('status')).toHaveTextContent('true');

    rerender(<Test target="second" />);
    expect(screen.getByRole('status')).toHaveTextContent('false');
  });

  it('keeps fullscreen state when ref callback changes on every render', () => {
    const { rerender } = render(<InlineRefTest />);
    enterFullscreen(screen.getByTestId('first'));
    expect(screen.getByRole('status')).toHaveTextContent('true');

    rerender(<InlineRefTest />);
    expect(screen.getByRole('status')).toHaveTextContent('true');
  });

  it('detects fullscreen document that was entered before mount', () => {
    fullscreenElement = document.documentElement;
    const { result } = renderHook(() => useFullscreenDocument());
    expect(result.current.fullscreen).toBe(true);

    fullscreenElement = null;
    act(() => {
      document.documentElement.dispatchEvent(new Event('fullscreenchange'));
    });
    expect(result.current.fullscreen).toBe(false);
  });
});
