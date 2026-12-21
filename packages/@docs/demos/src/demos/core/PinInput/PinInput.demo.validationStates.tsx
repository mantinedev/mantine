import { useId } from 'react';
import { Input, PinInput } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { inputValidationControls, InputValidationControls } from '../../../shared';

const messages = {
  error: 'Incorrect code',
  success: 'Code verified',
};

const code = `
import { PinInput } from '@mantine/core';

function Demo() {
  return <PinInput aria-label="Verification code" defaultValue="1234" error />;
}
`;

function getCode({ state = 'error', withMessage }: Partial<InputValidationControls>) {
  if (!withMessage) {
    return code.replace('error', state);
  }

  const message = state === 'error' ? 'Input.Error' : 'Input.Success';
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
        ${state}
      />
      <${message} id={messageId} mt={5}>${messages[state]}</${message}>
    </div>
  );
}
`;
}

function Wrapper({ state, withMessage }: InputValidationControls) {
  const messageId = useId();
  const Message = state === 'error' ? Input.Error : Input.Success;
  const inputProps = { [state]: true };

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
