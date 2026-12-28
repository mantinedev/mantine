import { Select } from '@mantine/core';
import { getInputValidationDemo } from '../../../shared';

const code = `
import { Select } from '@mantine/core';

function Demo() {
  return (
    <Select
      label="Framework"
      defaultValue="React"
      data={['React', 'Angular', 'Vue', 'Svelte']}
      {{props}}
    />
  );
}
`;

export const validationStates = getInputValidationDemo({
  code,
  error: 'This framework is unsupported',
  warning: 'This framework has limited support',
  success: 'This framework is supported',
  render: (props) => (
    <Select
      label="Framework"
      defaultValue="React"
      data={['React', 'Angular', 'Vue', 'Svelte']}
      {...props}
    />
  ),
});
