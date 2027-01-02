import { useState } from 'react';
import { act, fireEvent } from '@testing-library/react';
import { renderWithAct, screen, userEvent, wait } from '@mantine-tests/core';
import { DirectionProvider } from '../../../core';
import { Tour } from '../Tour';
import { TourRoot, TourRootProps } from './TourRoot';

const STEPS = [
  { target: 'target-1', title: 'Step 1 Title', body: 'Step 1 Content' },
  { target: 'target-2', title: 'Step 2 Title', body: 'Step 2 Content' },
];

function CompoundTour({ step: stepProp, onStepChange, ...props }: Partial<TourRootProps>) {
  const [uncontrolledStep, setUncontrolledStep] = useState(0);
  const step = stepProp ?? uncontrolledStep;
  const current = STEPS[step] || STEPS[0];

  return (
    <Tour.Root
      active
      stepsCount={STEPS.length}
      step={step}
      onStepChange={(value) => {
        setUncontrolledStep(value);
        onStepChange?.(value);
      }}
      {...props}
    >
      <Tour.Overlay targetRect={null} />
      <Tour.Tooltip targetElement={document.getElementById(current.target)} mounted>
        <Tour.CloseButton />
        <Tour.Title>{current.title}</Tour.Title>
        <Tour.Body>{current.body}</Tour.Body>
        <Tour.Navigation />
      </Tour.Tooltip>
    </Tour.Root>
  );
}

describe('@mantine/core/TourRoot', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement('div');
    for (let i = 1; i <= 2; i++) {
      const button = document.createElement('button');
      button.id = `target-${i}`;
      button.textContent = `Target ${i}`;
      container.appendChild(button);
    }
    document.body.appendChild(container);
  });

  afterEach(() => {
    document.body.removeChild(container);
  });

  it('has correct displayName', () => {
    expect(TourRoot.displayName).toBe('@mantine/core/TourRoot');
  });

  it('renders nothing when active is false', async () => {
    await renderWithAct(<CompoundTour active={false} />);
    expect(screen.queryByText('Step 1 Title')).not.toBeInTheDocument();
  });

  it('renders the compound tooltip with the current step content', async () => {
    await renderWithAct(<CompoundTour />);
    expect(screen.getByText('Step 1 Title')).toBeInTheDocument();
    expect(screen.getByText('Step 1 Content')).toBeInTheDocument();
    expect(screen.getByText('1 of 2')).toBeInTheDocument();
  });

  it('navigates with the Next and Back buttons', async () => {
    await renderWithAct(<CompoundTour />);

    await userEvent.click(screen.getByText('Next'));
    expect(screen.getByText('Step 2 Title')).toBeInTheDocument();

    await userEvent.click(screen.getByText('Back'));
    expect(screen.getByText('Step 1 Title')).toBeInTheDocument();
  });

  it('uses stepsCount for the step counter and the last step', async () => {
    const onClose = jest.fn();
    await renderWithAct(
      <Tour.Root active stepsCount={3} defaultStep={0} onClose={onClose}>
        <Tour.Overlay targetRect={null} />
        <Tour.Tooltip mounted>
          <Tour.Navigation />
        </Tour.Tooltip>
      </Tour.Root>
    );

    expect(screen.getByText('1 of 3')).toBeInTheDocument();
    await userEvent.click(screen.getByText('Next'));
    expect(screen.getByText('2 of 3')).toBeInTheDocument();
    expect(screen.getByText('Next')).toBeInTheDocument();

    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByText('3 of 3')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();

    await userEvent.keyboard('{ArrowRight}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  describe('keyboard navigation', () => {
    it('closes with Escape from an input', async () => {
      const onClose = jest.fn();
      const input = document.createElement('input');
      container.appendChild(input);
      await renderWithAct(<CompoundTour onClose={onClose} />);

      input.focus();
      fireEvent.keyDown(input, { key: 'Escape' });
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('navigates to next step with ArrowRight', async () => {
      const onStepChange = jest.fn();
      await renderWithAct(<CompoundTour step={0} onStepChange={onStepChange} />);

      await userEvent.keyboard('{ArrowRight}');
      expect(onStepChange).toHaveBeenCalledWith(1);
    });

    it('navigates to previous step with ArrowLeft', async () => {
      const onStepChange = jest.fn();
      await renderWithAct(<CompoundTour step={1} onStepChange={onStepChange} />);

      await userEvent.keyboard('{ArrowLeft}');
      expect(onStepChange).toHaveBeenCalledWith(0);
    });

    it('does not go below step 0 with ArrowLeft', async () => {
      const onStepChange = jest.fn();
      await renderWithAct(<CompoundTour step={0} onStepChange={onStepChange} />);

      await userEvent.keyboard('{ArrowLeft}');
      expect(onStepChange).not.toHaveBeenCalled();
    });

    it('closes the tour with ArrowRight on the last step', async () => {
      const onStepChange = jest.fn();
      const onClose = jest.fn();
      await renderWithAct(<CompoundTour step={1} onStepChange={onStepChange} onClose={onClose} />);

      await userEvent.keyboard('{ArrowRight}');
      expect(onStepChange).not.toHaveBeenCalled();
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('closes tour with Escape', async () => {
      const onClose = jest.fn();
      await renderWithAct(<CompoundTour onClose={onClose} />);

      await userEvent.keyboard('{Escape}');
      expect(onClose).toHaveBeenCalled();
    });

    it('does not respond to arrow keys when withKeyboardNavigation is false', async () => {
      const onStepChange = jest.fn();
      await renderWithAct(
        <CompoundTour step={0} onStepChange={onStepChange} withKeyboardNavigation={false} />
      );

      await userEvent.keyboard('{ArrowRight}');
      expect(onStepChange).not.toHaveBeenCalled();
    });

    it('does not close with Escape when closeOnEscape is false', async () => {
      const onClose = jest.fn();
      await renderWithAct(<CompoundTour onClose={onClose} closeOnEscape={false} />);

      await userEvent.keyboard('{Escape}');
      expect(onClose).not.toHaveBeenCalled();
    });

    it('swaps ArrowLeft and ArrowRight in RTL direction', async () => {
      const onStepChange = jest.fn();
      await renderWithAct(
        <DirectionProvider initialDirection="rtl" detectDirection={false}>
          <CompoundTour step={0} onStepChange={onStepChange} />
        </DirectionProvider>
      );

      await userEvent.keyboard('{ArrowLeft}');
      expect(onStepChange).toHaveBeenLastCalledWith(1);
    });

    it('ignores arrow hotkeys fired from inside the Tour.Tooltip target element', async () => {
      const onStepChange = jest.fn();
      const slider = document.createElement('div');
      slider.setAttribute('role', 'slider');
      slider.tabIndex = 0;
      document.getElementById('target-1')!.appendChild(slider);

      await renderWithAct(<CompoundTour step={0} onStepChange={onStepChange} />);

      slider.focus();
      expect(fireEvent.keyDown(slider, { key: 'ArrowRight' })).toBe(true);
      expect(onStepChange).not.toHaveBeenCalled();

      fireEvent.keyDown(document.body, { key: 'ArrowRight' });
      expect(onStepChange).toHaveBeenCalledWith(1);
    });
  });

  describe('lifecycle callbacks', () => {
    it('calls onStepOpen once on mount', async () => {
      const onStepOpen = jest.fn();
      await renderWithAct(<CompoundTour onStepOpen={onStepOpen} />);
      expect(onStepOpen.mock.calls).toEqual([[0]]);
    });

    it('calls onStepClose and onStepOpen when step changes', async () => {
      const onStepOpen = jest.fn();
      const onStepClose = jest.fn();
      const { rerender } = await renderWithAct(
        <CompoundTour step={0} onStepOpen={onStepOpen} onStepClose={onStepClose} />
      );
      onStepOpen.mockClear();

      await act(async () => {
        rerender(<CompoundTour step={1} onStepOpen={onStepOpen} onStepClose={onStepClose} />);
      });
      expect(onStepClose.mock.calls).toEqual([[0]]);
      expect(onStepOpen.mock.calls).toEqual([[1]]);
    });

    it('calls onStepClose once when active becomes false', async () => {
      const onStepClose = jest.fn();
      const { rerender } = await renderWithAct(<CompoundTour step={1} onStepClose={onStepClose} />);

      await act(async () => {
        rerender(<CompoundTour active={false} step={1} onStepClose={onStepClose} />);
      });
      expect(onStepClose.mock.calls).toEqual([[1]]);
    });

    it('does not emit duplicate callbacks when reopened on another step', async () => {
      const onStepOpen = jest.fn();
      const onStepClose = jest.fn();
      const props = { onStepOpen, onStepClose };
      const { rerender } = await renderWithAct(<CompoundTour step={1} {...props} />);

      await userEvent.click(screen.getByText('Skip'));
      expect(onStepClose.mock.calls).toEqual([[1]]);

      await act(async () => {
        rerender(<CompoundTour active={false} step={1} {...props} />);
      });
      expect(onStepClose.mock.calls).toEqual([[1]]);
      onStepOpen.mockClear();
      onStepClose.mockClear();

      await act(async () => {
        rerender(<CompoundTour active step={0} {...props} />);
      });
      expect(onStepOpen.mock.calls).toEqual([[0]]);
      expect(onStepClose).not.toHaveBeenCalled();
    });
  });

  describe('accessibility', () => {
    it('renders Tour.Tooltip as a dialog labelled by Tour.Title and described by Tour.Body', async () => {
      await renderWithAct(<CompoundTour />);
      const dialog = screen.getByRole('dialog', { name: 'Step 1 Title' });
      expect(dialog).toHaveAccessibleDescription('Step 1 Content');
    });

    it('moves focus inside Tour.Tooltip instead of the close button when focus is trapped', async () => {
      await renderWithAct(<CompoundTour />);
      await act(async () => {
        await wait(20);
      });
      const dialog = screen.getByRole('dialog');
      expect(dialog).toContainElement(document.activeElement as HTMLElement);
      expect(document.activeElement).not.toBe(screen.getByLabelText('Close'));
    });

    it('focuses Tour.Tooltip when focus is not trapped', async () => {
      await renderWithAct(<CompoundTour withOverlay={false} />);
      await act(async () => {
        await wait(20);
      });
      expect(document.activeElement).toBe(screen.getByRole('dialog'));
    });

    it('traps Tab inside Tour.Tooltip while Tour.Overlay blocks the page', async () => {
      await renderWithAct(<CompoundTour />);
      await act(async () => {
        await wait(20);
      });

      const dialog = screen.getByRole('dialog');
      screen.getByRole('button', { name: 'Next' }).focus();
      await userEvent.tab();
      expect(dialog).toContainElement(document.activeElement as HTMLElement);

      screen.getByLabelText('Close').focus();
      await userEvent.tab({ shift: true });
      expect(dialog).toContainElement(document.activeElement as HTMLElement);
    });

    it.each([
      ['withOverlay={false}', { withOverlay: false }],
      ['withOverlayInteraction', { withOverlayInteraction: true }],
    ])('lets Tab leave Tour.Tooltip with %s', async (_, props) => {
      await renderWithAct(<CompoundTour {...props} />);
      await act(async () => {
        await wait(20);
      });

      screen.getByRole('button', { name: 'Next' }).focus();
      await userEvent.tab();
      expect(screen.getByRole('dialog')).not.toContainElement(
        document.activeElement as HTMLElement
      );
    });

    it('allows keyboard access through an interactive Tour.Overlay until the cutout closes', async () => {
      const target = document.getElementById('target-2')!;
      const rect = target.getBoundingClientRect();
      const tour = (overlay: React.ReactNode) => (
        <Tour.Root active stepsCount={1}>
          {overlay}
          <Tour.Tooltip mounted targetElement={target}>
            <Tour.CloseButton />
          </Tour.Tooltip>
        </Tour.Root>
      );

      const { rerender } = await renderWithAct(
        tour(<Tour.Overlay withInteraction targetRect={rect} />)
      );
      await act(async () => {
        await wait(20);
      });
      expect(screen.getByRole('dialog')).toHaveFocus();
      await userEvent.tab({ shift: true });
      expect(target).toHaveFocus();
      await userEvent.tab();
      expect(screen.getByLabelText('Close')).toHaveFocus();

      for (const overlay of [
        <Tour.Overlay withInteraction />,
        null,
        <Tour.Overlay targetRect={rect} />,
        <>
          <Tour.Overlay withInteraction targetRect={rect} />
          <Tour.Overlay />
        </>,
        <>
          <Tour.Overlay withInteraction targetRect={rect} />
          <Tour.Overlay
            withInteraction
            targetRect={{ top: 100, left: 100, width: 20, height: 20 }}
          />
        </>,
      ]) {
        await act(async () => rerender(tour(overlay)));
        screen.getByLabelText('Close').focus();
        await userEvent.tab({ shift: true });
        expect(screen.getByLabelText('Close')).toHaveFocus();
        await act(async () => rerender(tour(<Tour.Overlay withInteraction targetRect={rect} />)));
        await userEvent.tab({ shift: true });
        expect(target).toHaveFocus();
      }

      await act(async () => rerender(tour(<Tour.Overlay />)));
      await act(async () => {
        await wait(20);
      });
      expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement);
    });

    it('preserves focus on Next when the next step closes the interactive cutout', async () => {
      const target = document.getElementById('target-2')!;
      const tour = (step: number) => (
        <Tour.Root active stepsCount={3} step={step}>
          <Tour.Overlay withInteraction={step === 0} targetRect={target.getBoundingClientRect()} />
          <Tour.Tooltip mounted targetElement={target}>
            <Tour.Navigation />
          </Tour.Tooltip>
        </Tour.Root>
      );
      const { rerender } = await renderWithAct(tour(0));
      const next = screen.getByRole('button', { name: 'Next' });
      await userEvent.click(next);
      expect(next).toHaveFocus();
      await act(async () => rerender(tour(1)));
      await act(async () => {
        await wait(20);
      });
      expect(next).toHaveFocus();
      await userEvent.tab();
      expect(screen.getByRole('button', { name: 'Skip' })).toHaveFocus();
    });

    it.each(['tooltip', 'attributes'])(
      'keeps focus in an explicitly modal %s with an interactive overlay',
      async (source) => {
        const target = document.getElementById('target-2')!;
        await renderWithAct(
          <Tour.Root
            active
            stepsCount={1}
            attributes={source === 'attributes' ? { tooltip: { 'aria-modal': true } } : undefined}
          >
            <Tour.Overlay withInteraction targetRect={target.getBoundingClientRect()} />
            <Tour.Tooltip
              mounted
              targetElement={target}
              {...(source === 'tooltip' && { 'aria-modal': 'true' as const })}
            >
              <Tour.CloseButton />
            </Tour.Tooltip>
          </Tour.Root>
        );

        screen.getByLabelText('Close').focus();
        await userEvent.tab({ shift: true });
        expect(screen.getByLabelText('Close')).toHaveFocus();
      }
    );

    it('moves focus to Tour.Tooltip when the focused Back button unmounts', async () => {
      await renderWithAct(<CompoundTour />);
      await userEvent.click(screen.getByText('Next'));
      await userEvent.click(screen.getByText('Back'));
      await act(async () => {
        await wait(20);
      });
      expect(document.activeElement).toBe(screen.getByRole('dialog', { name: 'Step 1 Title' }));
    });
  });

  it('hides Tour.Overlay and Tour.CloseButton with withOverlay and withCloseButton', async () => {
    const { container: renderContainer } = await renderWithAct(
      <CompoundTour withOverlay={false} withCloseButton={false} />
    );
    expect(renderContainer.querySelector('svg[role="presentation"]')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Close')).not.toBeInTheDocument();
  });

  describe('uncontrolled step', () => {
    function UncontrolledTour(props: Partial<TourRootProps>) {
      const [active, setActive] = useState(true);
      const [step, setStep] = useState(0);
      const current = STEPS[step] || STEPS[0];

      return (
        <>
          <button type="button" onClick={() => setActive(true)}>
            Start tour
          </button>
          <Tour.Root
            active={active}
            stepsCount={STEPS.length}
            onStepChange={setStep}
            onClose={() => setActive(false)}
            withOverlay={false}
            {...props}
          >
            <Tour.Tooltip targetElement={document.getElementById(current.target)} mounted>
              <Tour.Title>{current.title}</Tour.Title>
              <Tour.Navigation />
            </Tour.Tooltip>
          </Tour.Root>
        </>
      );
    }

    it('restarts from defaultStep after the tour is closed', async () => {
      await renderWithAct(<UncontrolledTour />);
      await userEvent.click(screen.getByText('Next'));
      expect(screen.getByText('Step 2 Title')).toBeInTheDocument();

      await userEvent.click(screen.getByText('Close'));
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

      await userEvent.click(screen.getByText('Start tour'));
      expect(screen.getByText('Step 1 Title')).toBeInTheDocument();
    });
  });
});
