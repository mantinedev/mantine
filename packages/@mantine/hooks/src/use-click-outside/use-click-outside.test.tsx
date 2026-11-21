import { useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useClickOutside } from './use-click-outside';

const flushTimers = () => new Promise((resolve) => setTimeout(resolve, 0));

async function focusFrame(frame: HTMLElement) {
  await act(async () => {
    frame.focus();
    window.dispatchEvent(new FocusEvent('blur'));
    await flushTimers();
  });
}

interface UseClickOutsideProps {
  handler: () => void;
  events?: string[] | null;
  nodes?: (HTMLElement | null)[];
  enabled?: boolean;
  capture?: boolean;
}

const Target: React.FunctionComponent<UseClickOutsideProps> = ({
  handler,
  events,
  nodes,
  enabled,
  capture,
}) => {
  const ref = useClickOutside(handler, events, nodes, enabled, capture);
  return <div data-testid="target" ref={ref} />;
};

describe('@mantine/hooks/use-click-outside', () => {
  afterAll(() => {
    jest.clearAllMocks();
  });

  it.each([false, true])(
    'ignores events without a body and resumes when it returns (nodes=%s)',
    (withNodes) => {
      const handler = jest.fn();
      const body = document.body;
      const { unmount } = render(
        <Target handler={handler} nodes={withNodes ? [document.createElement('div')] : undefined} />
      );
      body.remove();

      try {
        fireEvent.mouseDown(document.documentElement);
        fireEvent.touchStart(document.documentElement);
        expect(handler).not.toHaveBeenCalled();
      } finally {
        document.documentElement.append(body);
      }

      fireEvent.mouseDown(document.documentElement);
      fireEvent.touchStart(document.body);
      expect(handler).toHaveBeenCalledTimes(2);
      unmount();
    }
  );

  it('calls `handler` function when clicked outside target (no `events` given)', async () => {
    const handler = jest.fn();

    render(
      <>
        <Target handler={handler} />
        <div data-testid="outside-target" />
      </>
    );

    const target = screen.getByTestId('target');
    const outsideTarget = screen.getByTestId('outside-target');

    expect(handler).toHaveBeenCalledTimes(0);

    await userEvent.click(target);
    expect(handler).toHaveBeenCalledTimes(0);

    await userEvent.click(outsideTarget);
    expect(handler).toHaveBeenCalledTimes(1);

    await userEvent.click(outsideTarget);
    expect(handler).toHaveBeenCalledTimes(2);

    await userEvent.click(target);
    expect(handler).toHaveBeenCalledTimes(2);
  });

  it('calls `handler` only on given `events`', async () => {
    const handler = jest.fn();
    const events = ['keydown'];

    render(
      <>
        <Target handler={handler} events={events} />
        <div data-testid="outside-target" />
      </>
    );

    const target = screen.getByTestId('target');
    const outsideTarget = screen.getByTestId('outside-target');

    await userEvent.click(target);
    await userEvent.click(outsideTarget);
    expect(handler).toHaveBeenCalledTimes(0);

    await userEvent.type(target, '{enter}');
    await userEvent.type(outsideTarget, '{enter}');
    expect(handler).toHaveBeenCalledTimes(2);
  });

  it('ignores clicks outside the given `nodes`', async () => {
    const handler = jest.fn();

    const Wrapper: React.FunctionComponent = () => {
      const [ignore, setIgnore] = useState<HTMLDivElement | null>(null);
      return (
        <>
          <Target handler={handler} nodes={[ignore]} />
          <div data-testid="ignore-clicks" ref={setIgnore} />
        </>
      );
    };

    render(
      <div>
        <Wrapper />
      </div>
    );

    const ignoreClicks = screen.getByTestId('ignore-clicks');

    await userEvent.click(ignoreClicks);
    expect(handler).toHaveBeenCalledTimes(0);

    const target = screen.getByTestId('target');
    await userEvent.click(target);
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('calls the latest handler after rerender (no stale closure)', async () => {
    const first = jest.fn();
    const second = jest.fn();

    const { rerender } = render(
      <>
        <Target handler={first} />
        <div data-testid="outside-target" />
      </>
    );

    rerender(
      <>
        <Target handler={second} />
        <div data-testid="outside-target" />
      </>
    );

    await userEvent.click(screen.getByTestId('outside-target'));

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  it('does not re-register listeners when handler identity changes', async () => {
    const addSpy = jest.spyOn(document, 'addEventListener');
    const removeSpy = jest.spyOn(document, 'removeEventListener');

    const { rerender } = render(
      <>
        <Target handler={jest.fn()} />
        <div data-testid="outside-target" />
      </>
    );

    const initialAdds = addSpy.mock.calls.filter(([t]) => t === 'mousedown').length;
    const initialRemoves = removeSpy.mock.calls.filter(([t]) => t === 'mousedown').length;

    rerender(
      <>
        <Target handler={jest.fn()} />
        <div data-testid="outside-target" />
      </>
    );

    expect(addSpy.mock.calls.filter(([t]) => t === 'mousedown').length).toBe(initialAdds);
    expect(removeSpy.mock.calls.filter(([t]) => t === 'mousedown').length).toBe(initialRemoves);

    addSpy.mockRestore();
    removeSpy.mockRestore();
  });

  it('starts calling handler when enabled changes from false to true', async () => {
    const handler = jest.fn();

    const { rerender } = render(
      <>
        <Target handler={handler} enabled={false} />
        <div data-testid="outside-target" />
      </>
    );

    await userEvent.click(screen.getByTestId('outside-target'));
    expect(handler).not.toHaveBeenCalled();

    rerender(
      <>
        <Target handler={handler} enabled />
        <div data-testid="outside-target" />
      </>
    );

    await userEvent.click(screen.getByTestId('outside-target'));
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('stops calling handler when enabled changes from true to false', async () => {
    const handler = jest.fn();

    const { rerender } = render(
      <>
        <Target handler={handler} enabled />
        <div data-testid="outside-target" />
      </>
    );

    await userEvent.click(screen.getByTestId('outside-target'));
    expect(handler).toHaveBeenCalledTimes(1);

    rerender(
      <>
        <Target handler={handler} enabled={false} />
        <div data-testid="outside-target" />
      </>
    );

    await userEvent.click(screen.getByTestId('outside-target'));
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('propagates event to handler', async () => {
    const handler = jest.fn();

    render(
      <>
        <Target handler={handler} />
        <div data-testid="outside-target" />
      </>
    );

    const outsideTarget = screen.getByTestId('outside-target');

    await userEvent.click(outsideTarget);

    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler).toHaveBeenCalledWith(expect.any(MouseEvent));

    const event = handler.mock.calls[0][0];
    expect(event).toHaveProperty('type', 'mousedown');
    expect(event).toHaveProperty('target', outsideTarget);
  });

  it('does not call handler when outside element stops propagation in bubble phase', async () => {
    const handler = jest.fn();

    render(
      <>
        <Target handler={handler} />
        <div
          role="presentation"
          data-testid="outside-target"
          onMouseDown={(event) => event.stopPropagation()}
        />
      </>
    );

    await userEvent.click(screen.getByTestId('outside-target'));
    expect(handler).not.toHaveBeenCalled();
  });

  it('calls handler when outside element stops propagation and capture is true', async () => {
    const handler = jest.fn();

    render(
      <>
        <Target handler={handler} capture />
        <div data-testid="outside-target" onMouseDownCapture={(event) => event.stopPropagation()} />
      </>
    );

    await userEvent.click(screen.getByTestId('outside-target'));
    expect(handler).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByTestId('target'));
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('calls handler when an iframe outside target receives focus', async () => {
    const handler = jest.fn();

    render(
      <>
        <Target handler={handler} />
        <iframe title="outside-frame" />
      </>
    );

    await focusFrame(screen.getByTitle('outside-frame'));
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler).toHaveBeenCalledWith(expect.any(FocusEvent));
  });

  it('does not call handler when an iframe inside target receives focus', async () => {
    const handler = jest.fn();

    const InnerFrame = () => {
      const ref = useClickOutside<HTMLDivElement>(handler);
      return (
        <div ref={ref}>
          <iframe title="inner-frame" />
        </div>
      );
    };

    render(<InnerFrame />);

    await focusFrame(screen.getByTitle('inner-frame'));
    expect(handler).not.toHaveBeenCalled();
  });

  it('does not call handler when an iframe inside one of `nodes` receives focus', async () => {
    const handler = jest.fn();

    const Wrapper = () => {
      const [ignore, setIgnore] = useState<HTMLDivElement | null>(null);
      return (
        <>
          <Target handler={handler} nodes={[ignore]} />
          <div ref={setIgnore}>
            <iframe title="ignored-frame" />
          </div>
          <iframe title="outside-frame" />
        </>
      );
    };

    render(<Wrapper />);

    await focusFrame(screen.getByTitle('ignored-frame'));
    expect(handler).not.toHaveBeenCalled();

    await focusFrame(screen.getByTitle('outside-frame'));
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('does not call handler when an iframe is slotted into target inside a shadow root', async () => {
    const handler = jest.fn();
    const host = document.createElement('div');
    const container = document.createElement('div');
    container.appendChild(document.createElement('slot'));
    host.attachShadow({ mode: 'open' }).appendChild(container);
    const frame = document.createElement('iframe');
    host.appendChild(frame);
    document.body.appendChild(host);

    try {
      render(<Target handler={handler} nodes={[container]} />);
      await focusFrame(frame);
      expect(handler).not.toHaveBeenCalled();
    } finally {
      host.remove();
    }
  });

  it('does not call handler when window loses focus without an iframe being focused', async () => {
    const handler = jest.fn();
    render(<Target handler={handler} />);

    await act(async () => {
      window.dispatchEvent(new FocusEvent('blur'));
      await flushTimers();
    });

    expect(handler).not.toHaveBeenCalled();
  });

  it('calls handler when an iframe receives focus after window blur', async () => {
    const handler = jest.fn();

    render(
      <>
        <Target handler={handler} />
        <iframe title="outside-frame" />
      </>
    );

    await act(async () => {
      window.dispatchEvent(new FocusEvent('blur'));
      screen.getByTitle('outside-frame').focus();
      await flushTimers();
    });

    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('does not call handler when unmounted before the iframe focus check', async () => {
    const handler = jest.fn();

    const { unmount } = render(
      <>
        <Target handler={handler} />
        <iframe title="outside-frame" />
      </>
    );

    await act(async () => {
      screen.getByTitle('outside-frame').focus();
      window.dispatchEvent(new FocusEvent('blur'));
      unmount();
      await flushTimers();
    });

    expect(handler).not.toHaveBeenCalled();
  });

  it('does not call handler on iframe focus when disabled', async () => {
    const handler = jest.fn();

    render(
      <>
        <Target handler={handler} enabled={false} />
        <iframe title="outside-frame" />
      </>
    );

    await focusFrame(screen.getByTitle('outside-frame'));
    expect(handler).not.toHaveBeenCalled();
  });

  it('removes window blur listener on unmount', () => {
    const spy = jest.spyOn(window, 'removeEventListener');
    const { unmount } = render(<Target handler={jest.fn()} />);

    unmount();
    expect(spy).toHaveBeenCalledWith('blur', expect.any(Function));
    spy.mockRestore();
  });

  it('removes capture listeners on unmount', () => {
    const spy = jest.spyOn(document, 'removeEventListener');
    const { unmount } = render(<Target handler={jest.fn()} capture />);

    unmount();
    expect(spy).toHaveBeenCalledWith('mousedown', expect.any(Function), true);
    expect(spy).toHaveBeenCalledWith('touchstart', expect.any(Function), true);
    spy.mockRestore();
  });
});
