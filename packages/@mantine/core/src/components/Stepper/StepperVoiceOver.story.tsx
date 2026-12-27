import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { Stepper } from './Stepper';
import { useStepper } from './use-stepper/use-stepper';

export default { title: 'VoiceOver/Stepper' };

export function Basic() {
  return (
    <>
      <VoiceOverStart />
      <Stepper>
        <Stepper.Step label="Account" description="Contact details">
          <input aria-label="Account email" value="ada@example.org" readOnly />
        </Stepper.Step>
        <Stepper.Step label="Billing" disabled>
          <input aria-label="Card number" readOnly />
        </Stepper.Step>
        <Stepper.Step label="Review">
          <input aria-label="Order total" value="42 credits" readOnly />
        </Stepper.Step>
      </Stepper>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Restricted() {
  const controller = useStepper();

  return (
    <>
      <VoiceOverStart />
      <Stepper
        controller={controller}
        orientation="vertical"
        allowNextStepsSelect={false}
        keepMounted
      >
        <Stepper.Step label="Profile">
          <input aria-label="Alias" />
        </Stepper.Step>
        <Stepper.Step label="Delivery">
          <h2>Choose delivery</h2>
        </Stepper.Step>
        <Stepper.Step label="Confirm" allowStepSelect={false}>
          <h2>Confirm order</h2>
        </Stepper.Step>
        <Stepper.Completed>
          <h2>Order placed</h2>
        </Stepper.Completed>
      </Stepper>
      <button type="button" onClick={controller.next}>
        Continue
      </button>
      <input aria-label="After" readOnly />
    </>
  );
}

export function ReadOnly() {
  return (
    <>
      <VoiceOverStart />
      <Stepper active={1}>
        <Stepper.Step aria-label="Draft">
          <h2>Writing draft</h2>
        </Stepper.Step>
        <Stepper.Step label="Upload" loading>
          <h2>Sending files</h2>
        </Stepper.Step>
        <Stepper.Step aria-label="Publish">
          <h2>Publish files</h2>
        </Stepper.Step>
      </Stepper>
      <input aria-label="After" readOnly />
    </>
  );
}
