import { MaskInput } from '@mantine/core';
import { getInputValidationDemo } from '../../../shared';

const code = `
import { MaskInput } from '@mantine/core';

function Demo() {
  return (
    <MaskInput
      label="Phone number"
      mask="(999) 999-9999"
      defaultValue="2025550123"
      {{props}}
    />
  );
}
`;

export const validationStates = getInputValidationDemo({
  code,
  error: 'This number is already registered',
  warning: 'Check the area code before continuing',
  success: 'Phone number verified',
  render: (props) => (
    <MaskInput label="Phone number" mask="(999) 999-9999" defaultValue="2025550123" {...props} />
  ),
});
