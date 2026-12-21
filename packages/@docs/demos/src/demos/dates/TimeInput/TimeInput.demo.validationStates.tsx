import { TimeInput } from '@mantine/dates';
import { getInputValidationDemo } from '../../../shared';

const code = `
import { TimeInput } from '@mantine/dates';

function Demo() {
  return (
    <TimeInput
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
  success: 'This time is available',
  render: (props) => <TimeInput label="Start time" defaultValue="14:30" {...props} />,
});
