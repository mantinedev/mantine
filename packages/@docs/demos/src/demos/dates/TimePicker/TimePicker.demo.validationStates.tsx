import { TimePicker } from '@mantine/dates';
import { getInputValidationDemo } from '../../../shared';

const code = `
import { TimePicker } from '@mantine/dates';

function Demo() {
  return (
    <TimePicker
      label="Start time"
      defaultValue="14:30"
      {{props}}
    />
  );
}
`;

export const validationStates = getInputValidationDemo({
  code,
  error: 'This time is unavailable',
  warning: 'This time is outside business hours',
  success: 'This time is available',
  render: (props) => <TimePicker label="Start time" defaultValue="14:30" {...props} />,
});
