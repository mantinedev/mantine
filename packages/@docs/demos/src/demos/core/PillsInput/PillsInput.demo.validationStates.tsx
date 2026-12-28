import { Pill, PillsInput } from '@mantine/core';
import { getInputValidationDemo } from '../../../shared';

const code = `
import { Pill, PillsInput } from '@mantine/core';

function Demo() {
  return (
    <PillsInput
      label="Tags"
      {{props}}
    >
      <Pill.Group>
        <Pill>React</Pill>
        <PillsInput.Field placeholder="Enter tags" />
      </Pill.Group>
    </PillsInput>
  );
}
`;

export const validationStates = getInputValidationDemo({
  code,
  error: 'This tag is unavailable',
  warning: 'This tag is rarely used',
  success: 'Tag accepted',
  render: (props) => (
    <PillsInput label="Tags" {...props}>
      <Pill.Group>
        <Pill>React</Pill>
        <PillsInput.Field placeholder="Enter tags" />
      </Pill.Group>
    </PillsInput>
  ),
});
