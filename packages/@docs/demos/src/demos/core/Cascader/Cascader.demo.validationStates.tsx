import { Cascader } from '@mantine/core';
import { getInputValidationDemo } from '../../../shared';
import { data, dataCode } from './data';

const code = `
import { Cascader } from '@mantine/core';
import { data } from './data';

function Demo() {
  return (
    <Cascader
      label="Location"
      defaultValue={['asia', 'jp', 'tokyo']}
      data={data}
      {{props}}
    />
  );
}
`;

export const validationStates = getInputValidationDemo({
  code,
  dataCode,
  error: 'Delivery is unavailable here',
  warning: 'Delivery to this location may take longer',
  success: 'We deliver to this location',
  render: (props) => (
    <Cascader label="Location" defaultValue={['asia', 'jp', 'tokyo']} data={data} {...props} />
  ),
});
