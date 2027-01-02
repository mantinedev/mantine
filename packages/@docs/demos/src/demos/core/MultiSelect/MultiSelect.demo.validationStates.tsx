import { MultiSelect } from '@mantine/core';
import { getInputValidationDemo } from '../../../shared';

const code = `
import { MultiSelect } from '@mantine/core';

function Demo() {
  return (
    <MultiSelect
      label="Frameworks"
      defaultValue={['React', 'Vue']}
      data={['React', 'Angular', 'Vue', 'Svelte']}
      {{props}}
    />
  );
}
`;

export const validationStates = getInputValidationDemo({
  code,
  error: 'These frameworks are incompatible',
  warning: 'Using both frameworks may increase bundle size',
  success: 'These frameworks are compatible',
  render: (props) => (
    <MultiSelect
      label="Frameworks"
      defaultValue={['React', 'Vue']}
      data={['React', 'Angular', 'Vue', 'Svelte']}
      {...props}
    />
  ),
});
