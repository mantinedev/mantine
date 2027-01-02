import { Autocomplete } from '@mantine/core';
import { getInputValidationDemo } from '../../../shared';

const code = `
import { Autocomplete } from '@mantine/core';

function Demo() {
  return (
    <Autocomplete
      label="City"
      defaultValue="Tokyo"
      data={['Tokyo', 'Seoul', 'London', 'Paris']}
      {{props}}
    />
  );
}
`;

export const validationStates = getInputValidationDemo({
  code,
  error: 'Delivery is unavailable in this city',
  warning: 'Delivery to this city may take longer',
  success: 'We deliver to this city',
  render: (props) => (
    <Autocomplete
      label="City"
      defaultValue="Tokyo"
      data={['Tokyo', 'Seoul', 'London', 'Paris']}
      {...props}
    />
  ),
});
