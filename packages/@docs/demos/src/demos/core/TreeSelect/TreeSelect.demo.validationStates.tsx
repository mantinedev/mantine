import { TreeSelect } from '@mantine/core';
import { getInputValidationDemo } from '../../../shared';
import { data, dataCode } from './data';

const code = `
import { TreeSelect } from '@mantine/core';
import { data } from './data';

function Demo() {
  return (
    <TreeSelect
      label="Product"
      defaultValue="iphone"
      data={data}
      {{props}}
    />
  );
}
`;

export const validationStates = getInputValidationDemo({
  code,
  dataCode,
  error: 'This product is out of stock',
  warning: 'Only one item left in stock',
  success: 'This product is in stock',
  render: (props) => <TreeSelect label="Product" defaultValue="iphone" data={data} {...props} />,
});
