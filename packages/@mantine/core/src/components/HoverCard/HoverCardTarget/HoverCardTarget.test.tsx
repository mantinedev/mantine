import { act, waitFor } from '@testing-library/react';
import {
  createContextContainer,
  patchConsoleError,
  render,
  screen,
  tests,
  userEvent,
} from '@mantine-tests/core';
import { HoverCard } from '../HoverCard';
import { HoverCardTarget, HoverCardTargetProps } from './HoverCardTarget';

const defaultProps: HoverCardTargetProps = {
  children: <div>test</div>,
};

const TestContainer = createContextContainer(HoverCardTarget, HoverCard, { opened: true });

describe('@mantine/core/HoverCardTarget', () => {
  tests.itThrowsContextError({
    component: HoverCardTarget,
    props: defaultProps,
    error: 'HoverCard component was not found in the tree',
  });

  it('only references a mounted tooltip during the opening transition', async () => {
    render(
      <>
        <span id="hours">Weekdays</span>
        <HoverCard role="tooltip">
          <HoverCard.Target>
            <button type="button" aria-describedby="hours">
              Help
            </button>
          </HoverCard.Target>
          <HoverCard.Dropdown>Call support</HoverCard.Dropdown>
        </HoverCard>
      </>,
      undefined,
      { env: 'default' }
    );

    const target = screen.getByRole('button');
    act(() => target.focus());
    expect(target).toHaveAttribute('aria-describedby', 'hours');
    await waitFor(() => expect(target).toHaveAccessibleDescription('Weekdays Call support'));
  });

  it('keeps the target usable without referencing a disabled tooltip', async () => {
    const onFocus = jest.fn();
    const onClick = jest.fn();
    render(
      <HoverCard disabled role="tooltip">
        <HoverCard.Target>
          <button type="button" onFocus={onFocus} onClick={onClick}>
            Archive
          </button>
        </HoverCard.Target>
        <HoverCard.Dropdown>Archived files</HoverCard.Dropdown>
      </HoverCard>
    );

    const target = screen.getByRole('button', { name: 'Archive' });
    await userEvent.tab();
    expect(target).toHaveFocus();
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(target).not.toHaveAttribute('aria-describedby');
    await userEvent.hover(target);
    expect(target).not.toHaveAttribute('aria-describedby');
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('retains the original description when an open tooltip is disabled', async () => {
    function Demo({ disabled }: { disabled?: boolean }) {
      return (
        <>
          <span id="plan">Monthly plan</span>
          <HoverCard role="tooltip" disabled={disabled} transitionProps={{ duration: 0 }}>
            <HoverCard.Target>
              <button type="button" aria-describedby="plan">
                Storage
              </button>
            </HoverCard.Target>
            <HoverCard.Dropdown>Ten gigabytes</HoverCard.Dropdown>
          </HoverCard>
        </>
      );
    }

    const { rerender } = render(<Demo />);
    const target = screen.getByRole('button');
    await userEvent.tab();
    expect(target).toHaveAccessibleDescription('Monthly plan Ten gigabytes');
    rerender(<Demo disabled />);
    expect(target).toHaveFocus();
    expect(target).toHaveAttribute('aria-describedby', 'plan');
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('throws error if children cannot be processed', () => {
    const error = new Error(
      'HoverCard.Target component children should be an element or a component that accepts ref. Fragments, strings, numbers and other primitive values are not supported'
    );
    patchConsoleError();
    expect(() => render(<TestContainer>Hello</TestContainer>)).toThrow(error);
    expect(() => render(<TestContainer>{2}</TestContainer>)).toThrow(error);
    expect(() =>
      render(
        <TestContainer>
          <>fragment</>
        </TestContainer>
      )
    ).toThrow(error);
    expect(() =>
      render(
        <TestContainer>
          <div>node 1</div>
          <div>node 2</div>
        </TestContainer>
      )
    ).toThrow(error);
    patchConsoleError.release();
  });

  it('has correct displayName', () => {
    expect(HoverCardTarget.displayName).toEqual('@mantine/core/HoverCardTarget');
  });
});
