import { FileInput } from '@mantine/core';
import { getInputValidationDemo } from '../../../shared';

const code = `
import { FileInput } from '@mantine/core';

const defaultFile = new File([], 'profile.jpg', { type: 'image/jpeg' });

function Demo() {
  return (
    <FileInput
      label="Profile picture"
      defaultValue={defaultFile}
      {{props}}
    />
  );
}
`;

const defaultFile = new File([], 'profile.jpg', { type: 'image/jpeg' });

export const validationStates = getInputValidationDemo({
  code,
  error: 'File exceeds the 5 MB limit',
  warning: 'This image may look blurry',
  success: 'File accepted',
  render: (props) => <FileInput label="Profile picture" defaultValue={defaultFile} {...props} />,
});
