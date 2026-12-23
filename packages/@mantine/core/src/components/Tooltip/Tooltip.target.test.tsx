import { fireEvent, waitFor } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { Tooltip, TooltipProps } from './Tooltip';

describe('@mantine/core/Tooltip target', () => {
  it.each(['wrapped', 'external'])(
    'only references a mounted tooltip during the opening transition (%s target)',
    async (mode) => {
      const button = (
        <button type="button" id="help" aria-describedby="hours">
          Help
        </button>
      );
      const props = { label: 'Call support', events: { click: true } };
      render(
        <>
          <span id="hours">Weekdays</span>
          {mode === 'wrapped' ? (
            <Tooltip {...props}>{button}</Tooltip>
          ) : (
            <>
              {button}
              <Tooltip {...props} target="#help" />
            </>
          )}
        </>,
        undefined,
        { env: 'default' }
      );

      const target = screen.getByRole('button');
      fireEvent.click(target);
      expect(target).toHaveAttribute('aria-describedby', 'hours');
      await waitFor(() => expect(target).toHaveAccessibleDescription('Weekdays Call support'));
    }
  );

  it.each(['wrapped', 'external'])(
    'adds the tooltip to existing descriptions of a %s target only while open',
    async (mode) => {
      const onFocus = jest.fn();
      const onKeyDown = jest.fn();
      const button = (
        <button
          type="button"
          id="view"
          aria-describedby="format size"
          onFocus={onFocus}
          onKeyDown={onKeyDown}
        >
          View
        </button>
      );
      const props = { label: 'Read in browser', transitionProps: { duration: 0 } };
      render(
        <>
          <span id="format">PDF document</span>
          <span id="size">Two pages</span>
          {mode === 'wrapped' ? (
            <Tooltip {...props}>{button}</Tooltip>
          ) : (
            <>
              {button}
              <Tooltip {...props} target="#view" />
            </>
          )}
          <button type="button">Next</button>
        </>
      );

      const target = screen.getByRole('button', { name: 'View' });
      expect(target).toHaveAttribute('aria-describedby', 'format size');
      await userEvent.tab();
      expect(onFocus).toHaveBeenCalledTimes(1);
      expect(target).toHaveAccessibleName('View');
      expect(target).toHaveAccessibleDescription('PDF document Two pages Read in browser');
      expect(target).toHaveAttribute(
        'aria-describedby',
        `format size ${screen.getByRole('tooltip').id}`
      );

      await userEvent.keyboard('{Escape}');
      expect(onKeyDown).toHaveBeenCalledTimes(1);
      expect(target).toHaveFocus();
      expect(target).toHaveAttribute('aria-describedby', 'format size');
      expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

      await userEvent.tab();
      await userEvent.tab({ shift: true });
      expect(target).toHaveAccessibleDescription('PDF document Two pages Read in browser');
      await userEvent.tab();
      await waitFor(() => expect(target).toHaveAttribute('aria-describedby', 'format size'));
    }
  );

  it('uses native button activation once for an external click target', async () => {
    const onClick = jest.fn();
    render(
      <>
        <span id="hours">Weekdays</span>
        <button type="button" id="help" aria-describedby="hours" onClick={onClick}>
          Help
        </button>
        <Tooltip
          target="#help"
          label="Call support"
          events={{ click: true }}
          transitionProps={{ duration: 0 }}
        />
      </>
    );

    const target = screen.getByRole('button', { name: 'Help' });
    await userEvent.tab();
    await userEvent.hover(target);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    await userEvent.keyboard('{Enter}');
    expect(target).toHaveFocus();
    expect(target).toHaveAccessibleDescription('Weekdays Call support');
    expect(onClick).toHaveBeenCalledTimes(1);
    await userEvent.keyboard(' ');
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(target).toHaveAttribute('aria-describedby', 'hours');
    expect(onClick).toHaveBeenCalledTimes(2);

    await userEvent.click(target);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Call support');
    await userEvent.keyboard('{Escape}');
    expect(target).toHaveAttribute('aria-describedby', 'hours');
    expect(target).toHaveFocus();
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('detaches listeners and removes only its own description on retarget and unmount', async () => {
    function Demo({ target }: { target?: string }) {
      return (
        <>
          <span id="hint">Shared hint</span>
          <span id="extra">Extra hint</span>
          <button type="button" id="first" aria-describedby="hint">
            First
          </button>
          <button type="button" id="second" aria-describedby="hint">
            Second
          </button>
          {target && (
            <Tooltip
              target={target}
              label="Details"
              events={{ click: true }}
              transitionProps={{ duration: 0 }}
            />
          )}
        </>
      );
    }

    const { rerender } = render(<Demo target="#first" />);
    const first = screen.getByRole('button', { name: 'First' });
    const second = screen.getByRole('button', { name: 'Second' });
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(first).toHaveAccessibleDescription('Shared hint Details');
    rerender(<Demo target="#second" />);
    expect(first).toHaveAttribute('aria-describedby', 'hint');
    expect(second).toHaveAccessibleDescription('Shared hint Details');

    expect(first).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(second).toHaveAccessibleDescription('Shared hint Details');
    second.setAttribute('aria-describedby', `hint ${screen.getByRole('tooltip').id} extra`);
    rerender(<Demo />);
    expect(second).toHaveAttribute('aria-describedby', 'hint extra');
  });

  it('respects disabled and controlled state on external click targets', async () => {
    function Demo(props: Partial<TooltipProps>) {
      return (
        <>
          <button type="button" id="help">
            Help
          </button>
          <Tooltip
            label="Call support"
            target="#help"
            events={{ click: true }}
            transitionProps={{ duration: 0 }}
            {...props}
          />
        </>
      );
    }

    const { rerender } = render(<Demo disabled />);
    const target = screen.getByRole('button');
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(target).not.toHaveAttribute('aria-describedby');
    rerender(<Demo opened={false} />);
    await userEvent.keyboard(' ');
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    rerender(<Demo opened />);
    expect(target).toHaveAccessibleDescription('Call support');
    await userEvent.keyboard('{Enter}{Escape}');
    expect(target).toHaveAccessibleDescription('Call support');
    rerender(<Demo opened={false} />);
    expect(target).not.toHaveAttribute('aria-describedby');
  });
});
