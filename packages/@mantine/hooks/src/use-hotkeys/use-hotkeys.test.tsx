import { act, renderHook } from '@testing-library/react';
import { useHotkeys } from './use-hotkeys';

const dispatchEvent = (data: any) => {
  const event = new KeyboardEvent('keydown', data);
  document.documentElement.dispatchEvent(event);
  return event;
};

describe('@mantine/hooks/use-hotkey', () => {
  it('should listen to document events', () => {
    const handler = jest.fn();
    renderHook(() => useHotkeys([['shift+ctrl+S', handler]]));
    dispatchEvent({ shiftKey: true, ctrlKey: true, key: 'S' });
    expect(handler).toHaveBeenCalled();
  });

  it('should not fire when keys mismatch', () => {
    const handler = jest.fn();
    renderHook(() => useHotkeys([['alt+L', handler]]));
    dispatchEvent({ metaKey: true, key: 'L' });
    expect(handler).not.toHaveBeenCalled();
  });

  it('should not fire when event is no exact match', () => {
    const handler = jest.fn();
    renderHook(() => useHotkeys([['mod+P', handler]]));
    dispatchEvent({ metaKey: true, altKey: true, key: 'P' });
    expect(handler).not.toHaveBeenCalled();
  });

  it('correctly handles space key', () => {
    const handler = jest.fn();
    renderHook(() => useHotkeys([['shift+space', handler]]));
    dispatchEvent({ shiftKey: true, key: 'space' });
    expect(handler).toHaveBeenCalled();
  });

  it('correctly handles [plus] key', () => {
    const handler = jest.fn();
    renderHook(() => useHotkeys([['shift+[plus]', handler]]));
    dispatchEvent({ shiftKey: true, key: '+' });
    expect(handler).toHaveBeenCalled();
  });

  it('correctly handles physical key assignments like Digit1', () => {
    const handler = jest.fn();
    renderHook(() => useHotkeys([['Digit1', handler, { usePhysicalKeys: true }]]));
    dispatchEvent({ code: 'Digit1' });
    expect(handler).toHaveBeenCalled();
  });

  it('correctly handles physical key assignments like KeyA', () => {
    const handler = jest.fn();
    renderHook(() => useHotkeys([['KeyA', handler, { usePhysicalKeys: true }]]));
    dispatchEvent({ code: 'KeyA' });
    expect(handler).toHaveBeenCalled();
  });

  it('correctly ignores unclear numerical assignments when usePhyiscalKeys is true', () => {
    const handler = jest.fn();
    renderHook(() => useHotkeys([['1', handler, { usePhysicalKeys: true }]], [], true));
    dispatchEvent({ code: 'Numpad1' });
    expect(handler).not.toHaveBeenCalled();
  });

  it('correctly assumes physical keys when usePhysicalKeys is true', () => {
    const handler = jest.fn();
    renderHook(() => useHotkeys([['A', handler, { usePhysicalKeys: true }]], [], true));
    dispatchEvent({ code: 'KeyA' });
    expect(handler).toHaveBeenCalled();
  });

  it('calls preventDefault by default when options are not provided', () => {
    const handler = jest.fn();
    renderHook(() => useHotkeys([['ctrl+S', handler]]));
    const event = dispatchEvent({ ctrlKey: true, key: 'S', cancelable: true });
    expect(handler).toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(true);
  });

  it('calls preventDefault by default when only usePhysicalKeys option is provided', () => {
    const handler = jest.fn();
    renderHook(() => useHotkeys([['A', handler, { usePhysicalKeys: true }]]));
    const event = dispatchEvent({ code: 'KeyA', cancelable: true });
    expect(handler).toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(true);
  });

  it('does not call preventDefault when preventDefault option is false', () => {
    const handler = jest.fn();
    renderHook(() => useHotkeys([['ctrl+S', handler, { preventDefault: false }]]));
    const event = dispatchEvent({ ctrlKey: true, key: 'S', cancelable: true });
    expect(handler).toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(false);
  });

  it('does not re-register the listener when an inline array changes identity on rerender', () => {
    const addSpy = jest.spyOn(document.documentElement, 'addEventListener');
    const removeSpy = jest.spyOn(document.documentElement, 'removeEventListener');
    const handler = jest.fn();

    const { rerender } = renderHook(({ _value }) => useHotkeys([['ctrl+S', handler]]), {
      initialProps: { _value: 1 },
    });

    const initialAdds = addSpy.mock.calls.filter(([t]) => t === 'keydown').length;
    const initialRemoves = removeSpy.mock.calls.filter(([t]) => t === 'keydown').length;

    rerender({ _value: 2 });
    rerender({ _value: 3 });

    expect(addSpy.mock.calls.filter(([t]) => t === 'keydown').length).toBe(initialAdds);
    expect(removeSpy.mock.calls.filter(([t]) => t === 'keydown').length).toBe(initialRemoves);

    addSpy.mockRestore();
    removeSpy.mockRestore();
  });

  it('calls the latest handler after rerender (no stale closure)', () => {
    const first = jest.fn();
    const second = jest.fn();

    const { rerender } = renderHook(({ handler }) => useHotkeys([['ctrl+S', handler]]), {
      initialProps: { handler: first },
    });

    rerender({ handler: second });

    act(() => {
      dispatchEvent({ ctrlKey: true, key: 'S' });
    });

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  it('ignores events from inputs inside shadow root', () => {
    const handler = jest.fn();
    const host = document.createElement('div');
    const input = document.createElement('input');
    host.attachShadow({ mode: 'open' }).appendChild(input);
    document.body.appendChild(host);

    renderHook(() => useHotkeys([['K', handler]]));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', bubbles: true, composed: true }));
    expect(handler).not.toHaveBeenCalled();

    host.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', bubbles: true, composed: true }));
    expect(handler).toHaveBeenCalledTimes(1);

    document.body.removeChild(host);
  });

  it('prefers a hotkey that names the typed character over one matched by position', () => {
    const character = jest.fn();
    const position = jest.fn();
    renderHook(() =>
      useHotkeys([
        ['ctrl+1', position],
        ['ctrl+&', character],
      ])
    );
    dispatchEvent({ ctrlKey: true, key: '&', code: 'Digit1' });
    expect(character).toHaveBeenCalledTimes(1);
    expect(position).not.toHaveBeenCalled();
  });

  it('prefers the closest match across separate useHotkeys calls', () => {
    const character = jest.fn();
    const position = jest.fn();
    renderHook(() => useHotkeys([['ctrl+1', position]]));
    const { unmount } = renderHook(() => useHotkeys([['ctrl+&', character]]));

    dispatchEvent({ ctrlKey: true, key: '&', code: 'Digit1' });
    expect(character).toHaveBeenCalledTimes(1);
    expect(position).not.toHaveBeenCalled();

    unmount();
    dispatchEvent({ ctrlKey: true, key: '&', code: 'Digit1' });
    expect(character).toHaveBeenCalledTimes(1);
    expect(position).toHaveBeenCalledTimes(1);
  });

  it('prefers a hotkey that names shift across separate useHotkeys calls', () => {
    const plus = jest.fn();
    const shiftPlus = jest.fn();
    renderHook(() => useHotkeys([['[plus]', plus]]));
    renderHook(() => useHotkeys([['shift+[plus]', shiftPlus]]));

    dispatchEvent({ shiftKey: true, key: '+', code: 'Equal' });
    expect(shiftPlus).toHaveBeenCalledTimes(1);
    expect(plus).not.toHaveBeenCalled();
  });

  it('fires the same hotkey in every useHotkeys call', () => {
    const first = jest.fn();
    const second = jest.fn();
    renderHook(() => useHotkeys([['ctrl+K', first]]));
    renderHook(() => useHotkeys([['ctrl+K', second]]));

    dispatchEvent({ ctrlKey: true, key: 'k', code: 'KeyK' });
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);
  });

  it('does not let a call that ignores the event target block other calls', () => {
    const ignoresInputs = jest.fn();
    const allowsInputs = jest.fn();
    const input = document.createElement('input');
    document.body.appendChild(input);
    renderHook(() => useHotkeys([['ctrl+&', ignoresInputs]]));
    renderHook(() => useHotkeys([['ctrl+1', allowsInputs]], []));

    input.dispatchEvent(
      new KeyboardEvent('keydown', { ctrlKey: true, key: '&', code: 'Digit1', bubbles: true })
    );
    expect(ignoresInputs).not.toHaveBeenCalled();
    expect(allowsInputs).toHaveBeenCalledTimes(1);

    document.body.removeChild(input);
  });

  it('does not hand the event to another call when the matched call unmounts itself', () => {
    const position = jest.fn();
    const { unmount } = renderHook(() => useHotkeys([['ctrl+&', () => unmount()]]));
    renderHook(() => useHotkeys([['ctrl+1', position]]));

    dispatchEvent({ ctrlKey: true, key: '&', code: 'Digit1' });
    expect(position).not.toHaveBeenCalled();
  });

  it('stops other calls when a handler calls stopImmediatePropagation', () => {
    const second = jest.fn();
    renderHook(() => useHotkeys([['ctrl+K', (event) => event.stopImmediatePropagation()]]));
    renderHook(() => useHotkeys([['ctrl+K', second]]));

    dispatchEvent({ ctrlKey: true, key: 'k', code: 'KeyK' });
    expect(second).not.toHaveBeenCalled();
  });

  it('removes the listener on unmount', () => {
    const handler = jest.fn();
    const { unmount } = renderHook(() => useHotkeys([['ctrl+S', handler]]));

    unmount();

    act(() => {
      dispatchEvent({ ctrlKey: true, key: 'S' });
    });

    expect(handler).not.toHaveBeenCalled();
  });
});
