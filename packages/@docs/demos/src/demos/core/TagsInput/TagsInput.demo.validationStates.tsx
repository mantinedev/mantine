import { TagsInput } from '@mantine/core';
import { getInputValidationDemo } from '../../../shared';

const code = `
import { TagsInput } from '@mantine/core';

function Demo() {
  return (
    <TagsInput
      label="Tags"
      defaultValue={['React', 'Vue']}
      {{props}}
    />
  );
}
`;

export const validationStates = getInputValidationDemo({
  code,
  error: 'One or more tags are unavailable',
  warning: 'You have reached the tag limit',
  success: 'Tags accepted',
  render: (props) => <TagsInput label="Tags" defaultValue={['React', 'Vue']} {...props} />,
});
