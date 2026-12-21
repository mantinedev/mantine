import { FileInput } from '@mantine/core';
import { getInputValidationDemo } from '../../../shared';

const code = `
import { FileInput } from '@mantine/core';

function Demo() {
  return (
    <FileInput
      label="Profile picture"
      placeholder="Choose an image"
      {{props}}
    />
  );
}
`;

export const validationStates = getInputValidationDemo({
  code,
  error: 'File exceeds the 5 MB limit',
  success: 'File accepted',
  render: (props) => <FileInput label="Profile picture" placeholder="Choose an image" {...props} />,
});
