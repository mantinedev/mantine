import { JsonInput } from '@mantine/core';
import { getInputValidationDemo } from '../../../shared';

const code = `
import { JsonInput } from '@mantine/core';

function Demo() {
  return (
    <JsonInput
      label="Configuration"
      defaultValue='{"name": "mantine"}'
      rows={3}
      {{props}}
    />
  );
}
`;

export const validationStates = getInputValidationDemo({
  code,
  minHeight: 128,
  error: 'Missing required field: version',
  warning: 'No version specified, using the latest version',
  success: 'Configuration accepted',
  render: (props) => (
    <JsonInput label="Configuration" defaultValue='{"name": "mantine"}' rows={3} {...props} />
  ),
});
