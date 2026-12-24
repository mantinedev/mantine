import { Activity } from 'react';
import { render, renderHook } from '@testing-library/react';
import { useId } from './use-id';

describe('use-id', () => {
  it('avoids extra renders when mounting with a static id and then removing it', () => {
    let renderCount = 0;
    const view = renderHook(
      (id?: string) => {
        renderCount += 1;
        return useId(id);
      },
      { initialProps: 'test-id' }
    );

    expect(view.result.current).toBe('test-id');
    expect(renderCount).toBe(1);

    view.rerender();
    expect(view.result.current).toMatch(/^mantine-/);
    expect(renderCount).toBe(2);
  });

  it('returns random id if static id is not provided', () => {
    const view = renderHook(() => useId());
    expect(typeof view.result.current).toBe('string');
    expect(view.result.current.includes('mantine')).toBe(true);
    expect(view.result.current !== renderHook(() => useId()).result.current).toBe(true);
  });

  it.each([undefined, 'test-id'])(
    'keeps the generated id across Activity hide/reveal cycles with initial id %s',
    (initialId) => {
      function Input({ id }: { id?: string }) {
        return <input id={useId(id)} />;
      }

      const view = (mode: 'visible' | 'hidden', id?: string) => (
        <Activity mode={mode}>
          <Input id={id} />
        </Activity>
      );

      const { getByRole, rerender } = render(view('visible', initialId));
      rerender(view('visible'));
      const generatedId = getByRole('textbox').id;
      expect(generatedId).toMatch(/^mantine-/);

      rerender(view('hidden'));
      rerender(view('visible'));
      expect(getByRole('textbox').id).toBe(generatedId);
    }
  );
});
