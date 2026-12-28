import { DateTimePicker } from '@mantine/dates';
import { getInputValidationDemo } from '../../../shared';

const code = `
import { DateTimePicker } from '@mantine/dates';

function Demo() {
  return (
    <DateTimePicker
      label="Appointment"
      defaultValue="2026-06-15 14:30:00"
      {{props}}
    />
  );
}
`;

export const validationStates = getInputValidationDemo({
  code,
  error: 'This time slot is unavailable',
  warning: 'Only one appointment left at this time',
  success: 'This time slot is available',
  render: (props) => (
    <DateTimePicker label="Appointment" defaultValue="2026-06-15 14:30:00" {...props} />
  ),
});
