import { createNprogress } from './nprogress.store';

describe('@mantine/nprogress/nprogress.store', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('hides and resets progress after complete', () => {
    const [store, nprogress] = createNprogress();
    nprogress.start();
    nprogress.complete();
    expect(store.getState()).toMatchObject({ progress: 100, mounted: true });

    jest.advanceTimersByTime(50);
    expect(store.getState()).toMatchObject({ progress: 100, mounted: false });

    jest.advanceTimersByTime(100);
    expect(store.getState()).toMatchObject({ progress: 0, mounted: false });
  });

  it.each([0, 60])('starts from the beginning when called %dms after complete', (delay) => {
    const [store, nprogress] = createNprogress();
    nprogress.start();
    nprogress.complete();
    jest.advanceTimersByTime(delay);

    nprogress.start();
    expect(store.getState()).toMatchObject({ progress: 10, mounted: true });

    jest.advanceTimersByTime(50);
    expect(store.getState()).toMatchObject({ progress: 10, mounted: true });

    jest.advanceTimersByTime(100);
    expect(store.getState()).toMatchObject({ progress: 20, mounted: true });
    nprogress.reset();
  });

  it('keeps the value that is set right after complete', () => {
    const [store, nprogress] = createNprogress();
    nprogress.start();
    nprogress.complete();
    nprogress.set(30);

    jest.advanceTimersByTime(1000);
    expect(store.getState()).toMatchObject({ progress: 30, mounted: true });
  });

  it('continues from the current value when start is called after set', () => {
    const [store, nprogress] = createNprogress();
    nprogress.start();
    nprogress.complete();
    jest.advanceTimersByTime(1000);

    nprogress.set(40);
    nprogress.start();
    expect(store.getState()).toMatchObject({ progress: 44, mounted: true });
    nprogress.reset();
  });

  it('does not leave a timeout of increment behind after complete', () => {
    const [store, nprogress] = createNprogress();
    nprogress.start();
    nprogress.complete();
    jest.advanceTimersByTime(100);

    nprogress.increment();
    jest.advanceTimersByTime(60);
    nprogress.start();

    jest.advanceTimersByTime(90);
    expect(store.getState()).toMatchObject({ progress: 10, mounted: true });
    nprogress.reset();
    expect(jest.getTimerCount()).toBe(0);
  });
});
