import { createContextContainer, render, screen, tests, userEvent } from '@mantine-tests/core';
import { Stepper } from '../Stepper';
import { useStepper } from '../use-stepper/use-stepper';
import { StepperStep, StepperStepProps, StepperStepStylesNames } from './StepperStep';

const TestContainer = createContextContainer(StepperStep, Stepper, { active: 0 });

const defaultProps: StepperStepProps = {
  label: 'test-label',
  description: 'test-description',
  step: 1,
};

describe('@mantine/core/StepperStep', () => {
  tests.itSupportsSystemProps<StepperStepProps, StepperStepStylesNames>({
    component: TestContainer,
    props: defaultProps,
    children: true,
    displayName: '@mantine/core/StepperStep',
    stylesApiSelectors: [
      'step',
      'stepBody',
      'stepDescription',
      'stepIcon',
      'stepIconContent',
      'stepLabel',
      'stepWrapper',
    ],
    compound: true,
    providerStylesApi: false,
    stylesApiName: 'Stepper',
    selector: '.mantine-Stepper-step',
  });

  it('exposes read-only steps as unavailable until controlled selection is enabled', () => {
    const props: Stepper.Props = {
      active: 1,
      children: [
        <Stepper.Step aria-label="Draft" key="draft" />,
        <Stepper.Step label="Upload" loading key="upload" />,
        <Stepper.Step aria-label="Publish" allowStepSelect key="publish" />,
      ],
    };
    const { rerender } = render(<Stepper {...props} />);

    for (const name of ['Draft', 'Upload', 'Publish']) {
      const step = screen.getByRole('button', { name });
      expect(step).toHaveAttribute('aria-disabled', 'true');
      expect(step).not.toBeDisabled();
      expect(step).toHaveAttribute('tabindex', '-1');
    }
    expect(screen.getByRole('button', { name: 'Upload' })).toHaveAttribute('aria-current', 'step');

    rerender(<Stepper {...props} onActiveChange={jest.fn()} />);
    for (const step of screen.getAllByRole('button')) {
      expect(step).not.toHaveAttribute('aria-disabled');
      expect(step).toHaveAttribute('tabindex', '0');
    }
  });

  it('keeps focus when selecting a completed step makes it unavailable', async () => {
    const onStepClick = jest.fn();

    function Test() {
      const controller = useStepper({ defaultActive: 3 });
      return (
        <Stepper controller={controller} allowNextStepsSelect={false} onStepClick={onStepClick}>
          <Stepper.Step label="Profile" />
          <Stepper.Step label="Delivery">Shipping details</Stepper.Step>
          <Stepper.Step label="Confirm" allowStepSelect={false} />
          <Stepper.Completed>Done</Stepper.Completed>
        </Stepper>
      );
    }

    render(<Test />);
    const [profile, delivery, confirm] = screen.getAllByRole('button');
    expect(confirm).toHaveAttribute('aria-disabled', 'true');
    expect(delivery).not.toHaveAttribute('aria-disabled');
    await userEvent.tab();
    await userEvent.tab();
    expect(delivery).toHaveFocus();

    await userEvent.keyboard('{Enter}');
    expect(screen.getByText('Shipping details')).toBeInTheDocument();
    expect(delivery).toHaveFocus();
    expect(delivery).toHaveAttribute('aria-current', 'step');
    expect(delivery).toHaveAttribute('aria-disabled', 'true');
    expect(delivery).toHaveAttribute('tabindex', '-1');
    await userEvent.keyboard(' ');
    expect(onStepClick).toHaveBeenCalledTimes(1);
    expect(onStepClick).toHaveBeenCalledWith(1);
    await userEvent.tab({ shift: true });
    expect(profile).toHaveFocus();
  });

  it('distinguishes a blocked step from one with an independent click action', async () => {
    const onStepClick = jest.fn();
    const onClick = jest.fn();
    const onClickCapture = jest.fn();
    render(
      <Stepper active={0} onStepClick={onStepClick}>
        <Stepper.Step label="Locked" allowStepClick={false} />
        <Stepper.Step label="Local" allowStepSelect={false} onClick={onClick} />
        <Stepper.Step label="Capture" allowStepClick={false} onClickCapture={onClickCapture} />
      </Stepper>
    );

    const [locked, local, capture] = screen.getAllByRole('button');
    expect(locked).toHaveAttribute('aria-disabled', 'true');
    expect(local).not.toHaveAttribute('aria-disabled');
    expect(capture).not.toHaveAttribute('aria-disabled');
    await userEvent.click(locked);
    await userEvent.click(local);
    await userEvent.click(capture);
    expect(onStepClick).not.toHaveBeenCalled();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClickCapture).toHaveBeenCalledTimes(1);
  });

  it('preserves actions on custom roots and themed submit buttons', () => {
    render(
      <Stepper active={0}>
        <Stepper.Step label="Details" renderRoot={(props) => <a href="#details" {...props} />} />
        <Stepper.Step label="Save" />
      </Stepper>,
      { components: { UnstyledButton: { defaultProps: { type: 'submit' } } } }
    );
    expect(screen.getByRole('link')).not.toHaveAttribute('aria-disabled');
    const submit = screen.getByRole('button');
    expect(submit).toHaveAttribute('type', 'submit');
    expect(submit).not.toHaveAttribute('aria-disabled');
  });

  it('does not mark independent native button actions as unavailable', () => {
    render(
      <form>
        <Stepper active={0}>
          <Stepper.Step label="Submit" type="submit" />
          <Stepper.Step label="Reset" type="reset" />
          <Stepper.Step label="Details" popoverTarget="details" />
          <Stepper.Step label="Disabled" type="button" disabled />
        </Stepper>
        <div id="details" popover="auto" />
      </form>
    );
    for (const step of screen.getAllByRole('button')) {
      expect(step).not.toHaveAttribute('aria-disabled');
    }
    expect(screen.getByRole('button', { name: /Disabled/ })).toBeDisabled();
  });

  it('preserves step attributes and explicit ARIA overrides', () => {
    render(
      <Stepper active={0} attributes={{ step: { 'aria-disabled': false } }}>
        <Stepper.Step aria-current="page" aria-labelledby="title" aria-describedby="hint">
          <span id="title">Account</span>
          <span id="hint">Edit details</span>
        </Stepper.Step>
        <Stepper.Step aria-label="Billing" aria-disabled />
      </Stepper>
    );

    const account = screen.getByRole('button', { name: 'Account' });
    expect(account).toHaveAccessibleDescription('Edit details');
    expect(account).toHaveAttribute('aria-current', 'page');
    expect(account).toHaveAttribute('aria-disabled', 'false');
    const billing = screen.getByRole('button', { name: 'Billing' });
    expect(billing).toHaveAttribute('aria-disabled', 'true');
  });

  it('renders icon when withIcon is true', () => {
    const { rerender, container } = render(<TestContainer withIcon={false} />);
    expect(container.querySelectorAll('.mantine-Stepper-stepIcon')).toHaveLength(0);

    rerender(<TestContainer withIcon />);
    expect(container.querySelectorAll('.mantine-Stepper-stepIcon')).toHaveLength(1);
  });

  it('uses completed step text color for its loading indicator', () => {
    const { container } = render(
      <Stepper active={1} color="monochrome">
        <Stepper.Step loading label="Completed" />
        <Stepper.Step label="Current" />
      </Stepper>
    );

    expect(
      container.querySelector('.mantine-Stepper-stepCompletedIcon .mantine-Loader-root')
    ).toHaveStyle({ '--loader-color': 'currentColor' });
  });

  it('keeps the progress icon visible while it slides out on completion', () => {
    const step = <Stepper.Step icon="Default icon" progressIcon="In progress" />;
    const { rerender } = render(<Stepper active={0}>{step}</Stepper>, undefined, {
      env: 'default',
    });

    rerender(<Stepper active={1}>{step}</Stepper>);
    expect(screen.getByText('In progress')).toBeInTheDocument();
    expect(screen.queryByText('Default icon')).not.toBeInTheDocument();
  });

  it('renders step body if Step has label or description', () => {
    const { rerender, container } = render(<TestContainer />);
    expect(container.querySelectorAll('.mantine-Stepper-stepBody')).toHaveLength(0);

    rerender(<TestContainer label="test-label" />);
    expect(container.querySelectorAll('.mantine-Stepper-stepBody')).toHaveLength(1);
    expect(screen.getByText('test-label')).toBeInTheDocument();

    rerender(<TestContainer description="test-description" />);
    expect(container.querySelectorAll('.mantine-Stepper-stepBody')).toHaveLength(1);
    expect(screen.getByText('test-description')).toBeInTheDocument();
  });
});
