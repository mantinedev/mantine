import { act, render, screen } from '@testing-library/react';
import { useModal } from './use-modal';

function LockProbe({ opened }: { opened: boolean }) {
  const { shouldLockScroll } = useModal({
    opened,
    onClose: () => {},
    id: undefined,
    transitionProps: { duration: 0, exitDuration: 500 },
    trapFocus: false,
    closeOnEscape: false,
    returnFocus: false,
  });

  return <div data-testid="locked">{String(shouldLockScroll)}</div>;
}

describe('@mantine/core/use-modal', () => {
  it('keeps the scroll lock during the exit transition', () => {
    jest.useFakeTimers();
    // eslint-disable-next-line react/jsx-boolean-value
    const { rerender } = render(<LockProbe opened={true} />);
    rerender(<LockProbe opened={false} />);
    act(() => jest.advanceTimersByTime(100));
    expect(screen.getByTestId('locked')).toHaveTextContent('true');

    act(() => jest.advanceTimersByTime(400));
    expect(screen.getByTestId('locked')).toHaveTextContent('false');
    jest.useRealTimers();
  });
});
