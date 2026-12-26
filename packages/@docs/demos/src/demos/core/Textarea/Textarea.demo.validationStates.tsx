import { Textarea } from '@mantine/core';
import { getInputValidationDemo } from '../../../shared';

const code = `
import { Textarea } from '@mantine/core';

function Demo() {
  return (
    <Textarea
      label="Bio"
      defaultValue="I build React components."
      rows={3}
      {{props}}
    />
  );
}
`;

export const validationStates = getInputValidationDemo({
  code,
  minHeight: 128,
  error: 'Your bio must be at least 30 characters',
  warning: 'Your bio is close to the character limit',
  success: 'Bio accepted',
  render: (props) => (
    <Textarea label="Bio" defaultValue="I build React components." rows={3} {...props} />
  ),
});
