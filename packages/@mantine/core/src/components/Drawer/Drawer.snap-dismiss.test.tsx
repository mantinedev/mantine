import { createEvent, fireEvent } from '@testing-library/react';
import { render } from '@mantine-tests/core';
import { Drawer } from './Drawer';

describe('@mantine/core/Drawer snap dismissal', () => {
  it.each([
    [19, 0],
    [21, 1],
  ])('applies the threshold to the smallest visible snap (drag: %ipx)', (distance, closes) => {
    const rect = jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 400,
      height: 400,
    } as DOMRect);
    const onClose = jest.fn();

    try {
      const { container } = render(
        <Drawer
          opened
          onClose={onClose}
          withinPortal={false}
          position="bottom"
          snapPoints={[0.2, 1]}
          defaultActiveSnapPoint={0.2}
          withHandle
          dragHandlePosition="inside"
        />
      );
      const handle = container.querySelector('.mantine-Drawer-handle')!;
      const events = [
        [handle, createEvent.pointerDown(handle), 328, 1000],
        [window, createEvent.pointerMove(window), 328 + distance, 2000],
        [window, createEvent.pointerUp(window), 328 + distance, 2400],
      ] as const;

      for (const [target, event, clientY, timeStamp] of events) {
        Object.defineProperties(event, {
          button: { value: 0 },
          pointerId: { value: 1 },
          clientY: { value: clientY },
          timeStamp: { value: timeStamp },
        });
        fireEvent(target, event);
      }

      expect(onClose).toHaveBeenCalledTimes(closes);
    } finally {
      rect.mockRestore();
    }
  });
});
