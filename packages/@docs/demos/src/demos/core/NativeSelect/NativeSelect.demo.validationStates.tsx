import { NativeSelect } from '@mantine/core';
import { getInputValidationDemo } from '../../../shared';

const code = `
import { NativeSelect } from '@mantine/core';

function Demo() {
  return (
    <NativeSelect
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
    <NativeSelect
      label="Framework"
      defaultValue="React"
      data={['React', 'Angular', 'Vue', 'Svelte']}
      {...props}
    />
  ),
});
