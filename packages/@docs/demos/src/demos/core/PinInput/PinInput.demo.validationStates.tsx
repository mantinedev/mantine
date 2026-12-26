import { useId } from 'react';
import { Input, PinInput } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { inputValidationControls, InputValidationControls } from '../../../shared';

const messages = {
  error: 'Incorrect code',
  warning: 'This code expires in 30 seconds',
  success: 'Code verified',
};

const messageComponents = { error: 'Error', warning: 'Warning', success: 'Success' } as const;

function getCode({
  state = 'error',
  withMessage,
  withStateTextColor,
}: Partial<InputValidationControls>) {
  const message = `Input.${messageComponents[state]}`;
  if (!withMessage) {
    return `
import { PinInput } from '@mantine/core';

function Demo() {
  return (
    <PinInput
      aria-label="Verification code"
      defaultValue="1234"
      ${state}${withStateTextColor ? '\n      withStateTextColor' : ''}
    />
  );
}
`;
  }

  return `
import { useId } from 'react';
import { Input, PinInput } from '@mantine/core';

function Demo() {
  const messageId = useId();

  return (
    <div>
      <PinInput
        aria-label="Verification code"
        aria-describedby={messageId}
        defaultValue="1234"
        ${state}${withStateTextColor ? '\n        withStateTextColor' : ''}
      />
      <${message} id={messageId} mt={5}>${messages[state]}</${message}>
    </div>
  );
}
`;
}

function Wrapper({ state, withMessage, withStateTextColor }: InputValidationControls) {
  const messageId = useId();
  const Message = Input[messageComponents[state]];
  const inputProps = { [state]: true, withStateTextColor };

  return (
    <div>
      <PinInput
        aria-label="Verification code"
        aria-describedby={withMessage ? messageId : undefined}
        defaultValue="1234"
        {...inputProps}
      />
      {withMessage && (
        <Message id={messageId} mt={5}>
          {messages[state]}
        </Message>
      )}
    </div>
  );
}

export const validationStates: MantineDemo = {
  type: 'configurator',
  component: Wrapper,
  code: getCode,
  controls: inputValidationControls,
  centered: true,
  minHeight: 60,
};
