import { act, renderHook } from '@testing-library/react';
import { useScrollIntoView, UseScrollIntoViewOptions } from './use-scroll-into-view';

const DURATION = 400;
const FRAME = 16;
const PARENT_HEIGHT = 300;
const PARENT_WIDTH = 200;
const TARGET_OFFSET = 1000;

function setup(options: UseScrollIntoViewOptions = {}, targetWidth = 0) {
  const parent = document.createElement('div');
  const target = document.createElement('div');
  Object.defineProperty(parent, 'clientWidth', { value: PARENT_WIDTH, configurable: true });
  Object.defineProperty(parent, 'offsetWidth', { value: PARENT_WIDTH });
  parent.getBoundingClientRect = () =>
    ({ top: 0, left: 0, height: PARENT_HEIGHT, width: PARENT_WIDTH }) as DOMRect;
  target.getBoundingClientRect = () =>
    ({
      top: TARGET_OFFSET - parent.scrollTop,
      left: TARGET_OFFSET - parent.scrollLeft,
      height: 0,
      width: targetWidth,
    }) as DOMRect;

  const onScrollFinish = jest.fn();
  const hook = renderHook(() =>
    useScrollIntoView<HTMLDivElement, HTMLElement>({
      duration: DURATION,
      onScrollFinish,
      ...options,
    })
  );
  hook.result.current.scrollableRef.current = parent;
  hook.result.current.targetRef.current = target;

  const advance = (ms: number) => act(() => jest.advanceTimersByTime(ms));

  return { parent, hook, onScrollFinish, advance };
}

describe('@mantine/hooks/use-scroll-into-view', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('animates to the target over the duration', () => {
    const { parent, hook, onScrollFinish, advance } = setup();

    act(() => hook.result.current.scrollIntoView());
    advance(DURATION / 2);

    expect(parent.scrollTop).toBeGreaterThan(0);
    expect(parent.scrollTop).toBeLessThan(TARGET_OFFSET);
    expect(onScrollFinish).not.toHaveBeenCalled();

    advance(DURATION);

    expect(parent.scrollTop).toBeCloseTo(TARGET_OFFSET, -1);
    expect(onScrollFinish).toHaveBeenCalledTimes(1);
  });

  it.each([1, 25])('reaches the target when a frame exceeds the %s ms duration', (duration) => {
    const { parent, hook, onScrollFinish, advance } = setup({ duration });

    act(() => hook.result.current.scrollIntoView());
    advance(duration + 2 * FRAME);

    expect(parent.scrollTop).toBe(TARGET_OFFSET);
    expect(hook.result.current.scrolling).toBe(false);
    expect(onScrollFinish).toHaveBeenCalledTimes(1);
  });

  it('keeps custom easing progress between zero and one', () => {
    const easing = jest.fn((t: number) => t);
    const { parent, hook, advance } = setup({ duration: 25, easing });

    act(() => hook.result.current.scrollIntoView());
    advance(25 + 2 * FRAME);

    expect(easing).toHaveBeenLastCalledWith(1);
    expect(easing.mock.calls.every(([t]) => t >= 0 && t <= 1)).toBe(true);
    expect(parent.scrollTop).toBe(TARGET_OFFSET);
  });

  it('reaches the target immediately with zero duration', () => {
    const { parent, hook, onScrollFinish } = setup({ duration: 0 });

    act(() => hook.result.current.scrollIntoView());

    expect(parent.scrollTop).toBe(TARGET_OFFSET);
    expect(hook.result.current.scrolling).toBe(false);
    expect(onScrollFinish).toHaveBeenCalledTimes(1);
  });

  it('starts a full animation after cancel', () => {
    const { parent, hook, onScrollFinish, advance } = setup();

    act(() => hook.result.current.scrollIntoView());
    advance(150);
    act(() => hook.result.current.cancel());
    const cancelledAt = parent.scrollTop;
    advance(DURATION);

    act(() => hook.result.current.scrollIntoView());
    advance(FRAME);

    expect(parent.scrollTop).toBeLessThan(cancelledAt + (TARGET_OFFSET - cancelledAt) / 4);
    expect(onScrollFinish).not.toHaveBeenCalled();

    advance(DURATION);

    expect(parent.scrollTop).toBeCloseTo(TARGET_OFFSET, -1);
    expect(onScrollFinish).toHaveBeenCalledTimes(1);
  });

  it('starts a full animation when called while one is running', () => {
    const { parent, hook, onScrollFinish, advance } = setup();

    act(() => hook.result.current.scrollIntoView());
    advance(150);
    const restartedAt = parent.scrollTop;

    act(() => hook.result.current.scrollIntoView());
    advance(FRAME);

    expect(parent.scrollTop).toBeLessThan(restartedAt + (TARGET_OFFSET - restartedAt) / 4);

    advance(DURATION - 2 * FRAME);

    expect(onScrollFinish).not.toHaveBeenCalled();

    advance(3 * FRAME);

    expect(parent.scrollTop).toBeCloseTo(TARGET_OFFSET, -1);
    expect(onScrollFinish).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['y', 'center', TARGET_OFFSET - PARENT_HEIGHT / 2],
    ['y', 'end', TARGET_OFFSET - PARENT_HEIGHT],
    ['x', 'center', TARGET_OFFSET - PARENT_WIDTH / 2],
    ['x', 'end', TARGET_OFFSET - PARENT_WIDTH],
  ] as const)(
    'changes alignment of a target aligned to the start on the %s axis to %s',
    (axis, alignment, expected) => {
      const { parent, hook } = setup({ duration: 0, axis });
      const scrollProperty = axis === 'y' ? 'scrollTop' : 'scrollLeft';

      act(() => hook.result.current.scrollIntoView());
      expect(parent[scrollProperty]).toBe(TARGET_OFFSET);

      act(() => hook.result.current.scrollIntoView({ alignment }));
      expect(parent[scrollProperty]).toBe(expected);
    }
  );

  it.each(['y', 'x'] as const)(
    'applies offset to a target at the start edge on the %s axis',
    (axis) => {
      const { parent, hook } = setup({ duration: 0, axis, offset: 60 });
      const scrollProperty = axis === 'y' ? 'scrollTop' : 'scrollLeft';
      parent[scrollProperty] = TARGET_OFFSET;

      act(() => hook.result.current.scrollIntoView());
      expect(parent[scrollProperty]).toBe(TARGET_OFFSET - 60);

      act(() => hook.result.current.scrollIntoView());
      expect(parent[scrollProperty]).toBe(TARGET_OFFSET - 60);
    }
  );

  it.each([
    ['end', 120, 0],
    ['start', 80, -20],
  ] as const)(
    'keeps a visible horizontal list item in place with %s alignment',
    (alignment, width, offset) => {
      const { parent, hook } = setup({ axis: 'x', isList: true, duration: 0, offset }, width);

      for (const gap of [0, 1]) {
        parent.scrollLeft = TARGET_OFFSET - gap;
        act(() => hook.result.current.scrollIntoView({ alignment }));
        expect(parent.scrollLeft).toBe(TARGET_OFFSET - gap);
      }
    }
  );

  it.each(['start', 'end'] as const)(
    'aligns a horizontal list item clipped at either edge to the %s',
    (alignment) => {
      const width = 120;
      const { parent, hook } = setup({ axis: 'x', isList: true, duration: 0 }, width);
      const end = TARGET_OFFSET + width - PARENT_WIDTH;

      for (const position of [TARGET_OFFSET + 10, end - 10]) {
        parent.scrollLeft = position;
        act(() => hook.result.current.scrollIntoView({ alignment }));
        expect(parent.scrollLeft).toBe(alignment === 'start' ? TARGET_OFFSET : end);
      }
    }
  );

  it.each(['start', 'end'] as const)(
    'excludes borders and scrollbars when aligning a horizontal list item to the %s',
    (alignment) => {
      const { parent, hook } = setup({ axis: 'x', isList: true, duration: 0 }, 120);
      parent.style.cssText = 'box-sizing: content-box; width: 180px; border: 5px solid; padding: 0';
      Object.defineProperties(parent, {
        clientLeft: { value: 5 },
        clientWidth: { value: 180 },
      });
      parent.scrollLeft = TARGET_OFFSET - 70;
      act(() => hook.result.current.scrollIntoView({ alignment }));
      expect(parent.scrollLeft).toBe(TARGET_OFFSET - (alignment === 'start' ? 5 : 65));
    }
  );

  it('keeps a horizontal list item in place when the inner edges round to whole pixels', () => {
    const { parent, hook } = setup({ axis: 'x', isList: true, duration: 0 }, 50);
    Object.defineProperties(parent, {
      clientLeft: { value: 2 },
      clientWidth: { value: 196 },
    });
    parent.scrollLeft = TARGET_OFFSET - 148.8;
    act(() => hook.result.current.scrollIntoView());
    expect(parent.scrollLeft).toBe(TARGET_OFFSET - 148.8);
  });

  it.each([
    [200.25, 1],
    [200, 1.002],
    [200, 1.25],
    [200.375, 1.25],
  ])('keeps horizontal list items visible at width %spx and scale %s', (width, scale) => {
    const { parent, hook } = setup({ axis: 'x', isList: true, duration: 0 });
    parent.style.boxSizing = 'border-box';
    parent.style.width = `${width}px`;
    parent.getBoundingClientRect = () => ({ left: 0, width: width * scale }) as DOMRect;
    hook.result.current.targetRef.current!.getBoundingClientRect = () =>
      ({ left: (TARGET_OFFSET - parent.scrollLeft) * scale, width: 50 * scale }) as DOMRect;
    const end = TARGET_OFFSET - (width - 50);
    parent.scrollLeft = end;
    act(() => hook.result.current.scrollIntoView());
    expect(parent.scrollLeft).toBe(end);

    parent.scrollLeft = 0;
    act(() => hook.result.current.scrollIntoView({ alignment: 'end' }));
    expect(parent.scrollLeft).toBeCloseTo(end, 0);
  });

  it.each([null, document.documentElement])(
    'preserves document scroll with parent %s',
    (parent) => {
      const { hook } = setup({ axis: 'x', isList: true, duration: 0 });
      hook.result.current.scrollableRef.current = parent;
      const target = hook.result.current.targetRef.current!;
      target.getBoundingClientRect = () => ({ left: 50, width: 120 }) as DOMRect;
      const rect = jest
        .spyOn(parent || document.body, 'getBoundingClientRect')
        .mockReturnValue({ left: -500, width: 300 } as DOMRect);
      const width = jest.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(300);
      document.documentElement.scrollLeft = 500;

      try {
        act(() => hook.result.current.scrollIntoView());
        expect(document.documentElement.scrollLeft).toBe(500);
      } finally {
        rect.mockRestore();
        width.mockRestore();
        document.documentElement.scrollLeft = 0;
        document.body.scrollLeft = 0;
      }
    }
  );
});
