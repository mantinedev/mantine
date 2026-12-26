import { MaskedDateInput } from '@mantine/dates';
import { getInputValidationDemo } from '../../../shared';

const code = `
import { MaskedDateInput } from '@mantine/dates';

function Demo() {
  return (
    <MaskedDateInput
      label="Start date"
      defaultValue="2026-06-15"
      {{props}}
    />
  );
}
`;

export const validationStates = getInputValidationDemo({
  code,
  error: 'This date is unavailable',
  warning: 'Limited availability on this date',
  success: 'This date is available',
  render: (props) => <MaskedDateInput label="Start date" defaultValue="2026-06-15" {...props} />,
});
