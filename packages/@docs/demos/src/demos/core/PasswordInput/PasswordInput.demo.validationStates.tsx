import { PasswordInput } from '@mantine/core';
import { getInputValidationDemo } from '../../../shared';

const code = `
import { PasswordInput } from '@mantine/core';

function Demo() {
  return (
    <PasswordInput
      label="Password"
      defaultValue="mypassword"
      {{props}}
    />
  );
}
`;

export const validationStates = getInputValidationDemo({
  code,
  error: 'Choose a stronger password',
  success: 'Password accepted',
  render: (props) => <PasswordInput label="Password" defaultValue="mypassword" {...props} />,
});
