import { NumberInput } from '@mantine/core';
import { getInputValidationDemo } from '../../../shared';

const code = `
import { NumberInput } from '@mantine/core';

function Demo() {
  return (
    <NumberInput
      label="Quantity"
      defaultValue={5}
      {{props}}
    />
  );
}
`;

export const validationStates = getInputValidationDemo({
  code,
  error: 'Only 3 items left in stock',
  warning: 'Only 5 items left in stock',
  success: 'Quantity available',
  render: (props) => <NumberInput label="Quantity" defaultValue={5} {...props} />,
});
