import { useState } from 'react';
import { act, waitFor } from '@testing-library/react';
import { renderWithAct, screen, userEvent, wait } from '@mantine-tests/core';
import { Tour } from './Tour';

async function settleFocus() {
  await act(async () => {
    await wait(20);
  });
}

describe('@mantine/core/Tour step focus', () => {
  it('recovers from disabled Close before Tab and restores the opener on Escape', async () => {
    function Guide() {
      const [active, setActive] = useState(false);
      const [step, setStep] = useState(0);

      return (
        <>
          <button type="button" onClick={() => setActive(true)}>
            Start guide
          </button>
          <Tour.Root
            active={active}
            step={step}
            stepsCount={2}
            onStepChange={setStep}
            onClose={() => setActive(false)}
          >
            <Tour.Tooltip mounted>
              <Tour.CloseButton disabled={step === 0} />
              {step === 0 && <Tour.Title>Profile</Tour.Title>}
              <Tour.Navigation />
            </Tour.Tooltip>
          </Tour.Root>
        </>
      );
    }

    await renderWithAct(<Guide />);
    const opener = screen.getByRole('button', { name: 'Start guide' });
    opener.focus();
    await userEvent.keyboard('{Enter}');
    await settleFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Skip' })).toHaveFocus();
    await userEvent.tab();
    const next = screen.getByRole('button', { name: 'Next' });
    expect(next).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(next).toHaveAccessibleName('Close');
    expect(next).toHaveFocus();
    await userEvent.tab();
    const icon = screen.getByLabelText('Close');
    expect(icon).toHaveFocus();

    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('dialog', { name: 'Profile' })).toContainElement(icon);
    expect(icon).toBeDisabled();
    expect(next).toHaveAccessibleName('Next');
    expect(next).toBeEnabled();
    expect(screen.getByRole('dialog', { name: 'Profile' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Skip' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(opener).toHaveFocus());
  });

  it('recovers when Back disappears with shortcuts and the close icon disabled', async () => {
    const onClose = jest.fn();
    await renderWithAct(
      <Tour
        active
        defaultStep={1}
        withCloseButton={false}
        withKeyboardNavigation={false}
        closeOnEscape={false}
        labels={{ next: 'Continue' }}
        onClose={onClose}
      >
        <Tour.Step title="First">
          <button type="button">Edit profile</button>
        </Tour.Step>
        <Tour.Step title="Second" />
      </Tour>
    );
    await settleFocus();
    screen.getByRole('button', { name: 'Back' }).focus();
    await userEvent.keyboard(' ');
    expect(screen.queryByRole('button', { name: 'Back' })).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Close')).not.toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'First' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}{Escape}');
    expect(screen.getByRole('dialog', { name: 'First' })).toHaveFocus();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('focuses the tooltip when a controlled step removes the focused Close icon', async () => {
    const ui = (step: number) => (
      <Tour active step={step} withCloseButton={step === 1} withOverlay={false}>
        <Tour.Step title="First" />
        <Tour.Step title="Second" />
      </Tour>
    );
    const { rerender } = await renderWithAct(ui(1));
    await settleFocus();
    screen.getByLabelText('Close').focus();
    await act(async () => rerender(ui(0)));
    expect(screen.queryByLabelText('Close')).not.toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'First' })).toHaveFocus();
  });

  it('recovers when the focused navigation becomes disabled as a group', async () => {
    const ui = (step: number) => (
      <Tour.Root active step={step} stepsCount={2} withOverlay={false}>
        <Tour.Tooltip mounted>
          <Tour.CloseButton />
          <fieldset disabled={step === 1}>
            <Tour.Navigation />
          </fieldset>
        </Tour.Tooltip>
      </Tour.Root>
    );
    const { rerender } = await renderWithAct(ui(0));
    await settleFocus();
    screen.getByRole('button', { name: 'Next' }).focus();
    await act(async () => rerender(ui(1)));
    expect(screen.getByRole('dialog')).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByLabelText('Close')).toHaveFocus();
  });

  it('falls back to the tooltip when only an unrelated action is available', async () => {
    const ui = (step: number) => (
      <Tour.Root active step={step} stepsCount={2}>
        <Tour.Tooltip mounted>
          <Tour.CloseButton disabled={step === 0} />
          <button type="button">Delete account</button>
          {step === 1 && <Tour.Navigation />}
        </Tour.Tooltip>
      </Tour.Root>
    );
    const { rerender } = await renderWithAct(ui(1));
    await settleFocus();
    screen.getByLabelText('Close').focus();
    await act(async () => rerender(ui(0)));
    expect(screen.getByRole('dialog')).toHaveFocus();
  });

  it('respects focus explicitly moved during a controlled step change', async () => {
    const ui = (step: number) => (
      <Tour.Root active step={step} stepsCount={2} withOverlayInteraction>
        <Tour.Tooltip mounted>
          {step === 1 && <Tour.CloseButton />}
          {step === 0 && <input aria-label="Name" autoFocus />}
          <Tour.Navigation />
        </Tour.Tooltip>
      </Tour.Root>
    );
    const { rerender } = await renderWithAct(ui(1));
    await settleFocus();
    screen.getByLabelText('Close').focus();
    await act(async () => rerender(ui(0)));
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus();
  });

  it('preserves navigation clicks and focus moved by the click handler', async () => {
    const onStepChange = jest.fn();
    const onClick = jest.fn(() => screen.getByRole('button', { name: 'Target' }).focus());
    await renderWithAct(
      <>
        <button type="button">Target</button>
        <Tour.Root
          active
          defaultStep={1}
          stepsCount={2}
          onStepChange={onStepChange}
          withOverlayInteraction
        >
          <Tour.Tooltip mounted>
            <Tour.Navigation onClick={onClick} />
          </Tour.Tooltip>
        </Tour.Root>
      </>
    );
    await settleFocus();
    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    await settleFocus();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onStepChange.mock.calls).toEqual([[0]]);
    expect(screen.getByRole('button', { name: 'Target' })).toHaveFocus();
  });

  it('leaves focus outside the tooltip after the user tabs away from a control', async () => {
    const ui = (step: number) => (
      <>
        <button type="button">Target</button>
        <Tour.Root active step={step} stepsCount={2} withOverlayInteraction withinPortal={false}>
          <Tour.Tooltip mounted>
            <Tour.CloseButton disabled={step === 0} />
            <Tour.Navigation />
          </Tour.Tooltip>
        </Tour.Root>
      </>
    );
    const { rerender } = await renderWithAct(ui(1));
    await settleFocus();
    screen.getByLabelText('Close').focus();
    await userEvent.tab({ shift: true });
    const target = screen.getByRole('button', { name: 'Target' });
    expect(target).toHaveFocus();
    await act(async () => rerender(ui(0)));
    await settleFocus();
    expect(target).toHaveFocus();
  });
});
