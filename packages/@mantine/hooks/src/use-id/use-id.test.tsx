import { Activity, StrictMode } from 'react';
import { render, renderHook } from '@testing-library/react';
import { useId } from './use-id';

describe('use-id', () => {
  it('returns static id', () => {
    const view = renderHook(() => useId('test-id'));
    expect(view.result.current).toBe('test-id');
  });

  it('returns random id if static id is not provided', () => {
    const view = renderHook(() => useId());
    expect(typeof view.result.current).toBe('string');
    expect(view.result.current.includes('mantine')).toBe(true);
    expect(view.result.current !== renderHook(() => useId()).result.current).toBe(true);
  });

  it('keeps the same id across Activity hide/reveal cycles', () => {
    const holder: { id: string | null } = { id: null };

    function Capture() {
      holder.id = useId();
      return null;
    }

    const { rerender } = render(
      <Activity mode="visible">
        <Capture />
      </Activity>
    );

    const initialId = holder.id;
    expect(initialId).toBeTruthy();

    rerender(
      <Activity mode="hidden">
        <Capture />
      </Activity>
    );

    rerender(
      <Activity mode="visible">
        <Capture />
      </Activity>
    );

    expect(holder.id).toBe(initialId);
  });

  it('renders once at mount with static id', () => {
    let renders = 0;
    function Counter() {
      renders += 1;
      useId('static-id');
      return null;
    }

    render(<Counter />);
    expect(renders).toBe(1);
  });

  it('returns static id in StrictMode', () => {
    const view = renderHook(() => useId('test-id'), { wrapper: StrictMode });
    expect(view.result.current).toBe('test-id');
  });

  it('follows static id changes after mount', () => {
    const view = renderHook(({ id }: { id?: string }) => useId(id), {
      initialProps: { id: 'test-id' } as { id?: string },
    });
    expect(view.result.current).toBe('test-id');

    view.rerender({ id: undefined });
    expect(view.result.current).toMatch(/^mantine-/);

    view.rerender({ id: 'test-id-2' });
    expect(view.result.current).toBe('test-id-2');
  });
});
