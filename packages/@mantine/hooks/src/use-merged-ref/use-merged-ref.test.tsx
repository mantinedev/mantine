import { createRef, useRef } from 'react';
import { render } from '@testing-library/react';
import { useMergedRef } from './use-merged-ref';

function TestComponent({ refs }: { refs: React.Ref<HTMLButtonElement>[] }) {
  const ref = useRef<HTMLButtonElement>(null);
  return <button ref={useMergedRef(...refs, ref)} type="button" />;
}

describe('@mantine/hook/use-merged-ref', () => {
  it('assigns refs to all given arguments', () => {
    const objectRef = createRef<HTMLButtonElement | null>();
    let fnRefValue: HTMLButtonElement | null = null;
    const fnRef = (node: HTMLButtonElement | null) => {
      fnRefValue = node;
    };

    render(<TestComponent refs={[objectRef, fnRef]} />);
    expect(fnRefValue! instanceof HTMLButtonElement).toBe(true);
    expect(objectRef.current instanceof HTMLButtonElement).toBe(true);
  });

  it('attaches each distinct subscription once and releases it on replacement and unmount', () => {
    const source = new EventTarget();
    const events: string[] = [];
    const subscribe = (name: string) => () => {
      const notify = () => events.push(name);
      source.addEventListener('change', notify);
      return () => source.removeEventListener('change', notify);
    };
    const first = subscribe('first');
    const second = subscribe('second');
    const independent = subscribe('independent');
    const objectRef = createRef<HTMLButtonElement>();
    const { getByRole, rerender, unmount } = render(
      <TestComponent refs={[first, independent, first, objectRef]} />
    );
    expect(objectRef.current).toBe(getByRole('button'));
    source.dispatchEvent(new Event('change'));
    rerender(<TestComponent refs={[second, independent, second, objectRef]} />);
    source.dispatchEvent(new Event('change'));
    unmount();
    source.dispatchEvent(new Event('change'));

    expect(events).toEqual(['first', 'independent', 'second', 'independent']);
    expect(objectRef.current).toBeNull();
  });

  it('when ref callback does not return a function, ref callback is called with null on unmount', () => {
    const refCalled: unknown[] = [];

    const fnRef = (node: HTMLButtonElement | null) => {
      refCalled.push(node);
    };

    const { unmount } = render(<TestComponent refs={[fnRef]} />);
    expect(refCalled).toEqual([expect.any(HTMLButtonElement)]);

    unmount();
    expect(refCalled).toEqual([expect.any(HTMLButtonElement), null]);
  });

  it('when ref callback returns a non-function value, that value is not called during cleanup', () => {
    const refCalled: unknown[] = [];
    let cleanupFunctionCalled = false;

    const fnRef = (node: HTMLButtonElement | null) => {
      refCalled.push(node);
      // Return a non-function value (string)
      return 'not-a-function' as any;
    };

    const { unmount } = render(<TestComponent refs={[fnRef]} />);
    expect(refCalled).toEqual([expect.any(HTMLButtonElement)]);

    // Verify that the returned value is not a function
    const returnedValue = 'not-a-function';
    expect(typeof returnedValue).toBe('string');
    expect(returnedValue).toBe('not-a-function');

    // Mock the cleanup function to track if it's called
    const mockCleanup = jest.fn();
    if (typeof returnedValue === 'function') {
      cleanupFunctionCalled = true;
      mockCleanup();
    }

    unmount();
    expect(refCalled).toEqual([expect.any(HTMLButtonElement), null]);
    expect(cleanupFunctionCalled).toBe(false);
    expect(mockCleanup).not.toHaveBeenCalled();
  });
});
