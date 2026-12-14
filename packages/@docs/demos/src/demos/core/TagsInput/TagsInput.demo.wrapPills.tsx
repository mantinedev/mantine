import { TagsInput } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { TagsInput } from '@mantine/core';

function Demo() {
  return (
    <TagsInput
      label="Press Enter to submit a tag"
      placeholder="Enter tag"
      defaultValue={['React', 'Angular', 'Vue', 'Svelte']}
      maxDisplayedValues={3}
      wrapPills={false}
    />
  );
}
`;

function Demo() {
  return (
    <TagsInput
      label="Press Enter to submit a tag"
      placeholder="Enter tag"
      defaultValue={['React', 'Angular', 'Vue', 'Svelte']}
      maxDisplayedValues={3}
      wrapPills={false}
    />
  );
}

export const wrapPills: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  maxWidth: 340,
  centered: true,
};
