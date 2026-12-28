import { PhoneInput } from '@mantine/core';
import { getInputValidationDemo } from '../../../shared';

const code = `
import { PhoneInput } from '@mantine/core';

function Demo() {
  return (
    <PhoneInput
      label="Phone number"
      defaultCountry="us"
      defaultValue="+12025550123"
      {{props}}
    />
  );
}
`;

export const validationStates = getInputValidationDemo({
  code,
  error: 'This number is already registered',
  warning: 'Check the country code before continuing',
  success: 'Phone number verified',
  render: (props) => (
    <PhoneInput label="Phone number" defaultCountry="us" defaultValue="+12025550123" {...props} />
  ),
});
