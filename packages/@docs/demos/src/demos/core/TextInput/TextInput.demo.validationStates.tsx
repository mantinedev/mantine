import { TextInput } from '@mantine/core';
import { getInputValidationDemo } from '../../../shared';

const code = `
import { TextInput } from '@mantine/core';

function Demo() {
  return (
    <TextInput
      label="Username"
      defaultValue="mantine"
      {{props}}
    />
  );
}
`;

export const validationStates = getInputValidationDemo({
  code,
  error: 'This username is taken',
  success: 'This username is available',
  render: (props) => <TextInput label="Username" defaultValue="mantine" {...props} />,
});
