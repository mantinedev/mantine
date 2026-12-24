import { ColorInput } from '@mantine/core';
import { getInputValidationDemo } from '../../../shared';

const code = `
import { ColorInput } from '@mantine/core';

function Demo() {
  return (
    <ColorInput
      label="Brand color"
      defaultValue="#228be6"
      {{props}}
    />
  );
}
`;

export const validationStates = getInputValidationDemo({
  code,
  error: 'This color is already in use',
  success: 'This color is available',
  render: (props) => <ColorInput label="Brand color" defaultValue="#228be6" {...props} />,
});
