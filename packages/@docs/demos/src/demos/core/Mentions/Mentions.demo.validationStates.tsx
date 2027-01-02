import { Mentions } from '@mantine/core';
import { getInputValidationDemo } from '../../../shared';

const code = `
import { Mentions } from '@mantine/core';

function Demo() {
  return (
    <Mentions
      label="Comment"
      defaultValue="Ask @[Walter White](walter) for an update."
      {{props}}
    >
      <Mentions.Mention trigger="@" />
    </Mentions>
  );
}
`;

export const validationStates = getInputValidationDemo({
  code,
  minHeight: 128,
  error: 'This user cannot be mentioned',
  warning: 'This user is out of office',
  success: 'Comment accepted',
  render: (props) => (
    <Mentions label="Comment" defaultValue="Ask @[Walter White](walter) for an update." {...props}>
      <Mentions.Mention trigger="@" />
    </Mentions>
  ),
});
