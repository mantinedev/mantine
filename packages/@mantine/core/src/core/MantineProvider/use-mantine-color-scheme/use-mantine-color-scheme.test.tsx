import { act, render, renderHook } from '@testing-library/react';
import { localStorageColorSchemeManager } from '../color-scheme-managers';
import { MantineProvider } from '../MantineProvider';
import { useMantineColorScheme } from './use-mantine-color-scheme';

function Wrapper({ children }: { children: React.ReactNode }) {
  return <MantineProvider defaultColorScheme="dark">{children}</MantineProvider>;
}

describe('@mantine/core/MantineProvider/use-mantine-color-scheme', () => {
  it('returns color scheme from MantineProvider context', () => {
    const { result } = renderHook(() => useMantineColorScheme(), { wrapper: Wrapper });
    expect(result.current.colorScheme).toBe('dark');
  });

  it('follows external changes after a forced color scheme is removed', () => {
    const key = 'external-color-scheme';
    const manager = localStorageColorSchemeManager({ key });
    const set = jest.spyOn(manager, 'set');
    const root = document.createElement('div');

    function CurrentScheme() {
      return <output>{useMantineColorScheme().colorScheme}</output>;
    }

    const provider = (forceColorScheme?: 'light' | 'dark') => (
      <MantineProvider
        colorSchemeManager={manager}
        getRootElement={() => root}
        forceColorScheme={forceColorScheme}
      >
        <CurrentScheme />
      </MantineProvider>
    );
    const notify = (newValue: string) =>
      act(() => {
        window.dispatchEvent(
          new StorageEvent('storage', { key, newValue, storageArea: window.localStorage })
        );
      });

    const { getByRole, rerender } = render(provider('light'));
    const scheme = getByRole('status');
    notify('dark');
    expect(scheme).toHaveTextContent('light');
    expect(root).toHaveAttribute('data-mantine-color-scheme', 'light');

    rerender(provider());
    expect(scheme).toHaveTextContent('dark');
    expect(root).toHaveAttribute('data-mantine-color-scheme', 'dark');

    notify('light');
    expect(scheme).toHaveTextContent('light');
    expect(root).toHaveAttribute('data-mantine-color-scheme', 'light');
    expect(set).not.toHaveBeenCalled();
  });

  describe('with default values', () => {
    function DefaultWrapper({ children }: { children: React.ReactNode }) {
      return <MantineProvider>{children}</MantineProvider>;
    }

    it('returns the correct color schema based on prefers-color-scheme', () => {
      const { result } = renderHook(() => useMantineColorScheme(), { wrapper: DefaultWrapper });
      expect(result.current.colorScheme).toBe('light');
    });
  });

  it('does not assign innerHTML when disabling transitions', () => {
    jest.useFakeTimers();

    const descriptor = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML')!;
    const spy = jest.fn();
    Object.defineProperty(Element.prototype, 'innerHTML', {
      ...descriptor,
      set(value) {
        if (this instanceof HTMLStyleElement) {
          spy(value);
        }
        descriptor.set?.call(this, value);
      },
    });

    function NonceWrapper({ children }: { children: React.ReactNode }) {
      return (
        <MantineProvider defaultColorScheme="light" getStyleNonce={() => 'test-nonce'}>
          {children}
        </MantineProvider>
      );
    }

    try {
      const { result } = renderHook(() => useMantineColorScheme(), { wrapper: NonceWrapper });

      const expectTransitionStyle = () => {
        const style = document.head.querySelector<HTMLStyleElement>(
          'style[data-mantine-disable-transition]'
        );
        expect(style).not.toBeNull();
        expect(style).toHaveAttribute('data-mantine-styles', 'inline');
        expect(style).toHaveAttribute('data-mantine-disable-transition', 'true');
        expect(style).toHaveAttribute('nonce', 'test-nonce');
        expect(style?.textContent).toBe('*, *::before, *::after {transition: none !important;}');
      };

      act(() => result.current.setColorScheme('dark'));
      expectTransitionStyle();
      act(() => jest.advanceTimersByTime(10));
      expect(document.head.querySelector('style[data-mantine-disable-transition]')).toBeNull();

      act(() => result.current.toggleColorScheme());
      expectTransitionStyle();
      act(() => jest.advanceTimersByTime(10));
      expect(document.head.querySelector('style[data-mantine-disable-transition]')).toBeNull();

      act(() => result.current.clearColorScheme());
      expectTransitionStyle();
      act(() => jest.advanceTimersByTime(10));
      expect(document.head.querySelector('style[data-mantine-disable-transition]')).toBeNull();

      expect(spy).not.toHaveBeenCalled();
    } finally {
      Object.defineProperty(Element.prototype, 'innerHTML', descriptor);
      jest.useRealTimers();
    }
  });
});
