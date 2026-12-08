import { MultiSelect } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { MultiSelect } from '@mantine/core';

function Demo() {
  return (
    <MultiSelect
      label="Your favorite libraries"
      placeholder="Pick values"
      data={['React', 'Angular', 'Vue', 'Svelte', 'Solid', 'Preact']}
      defaultValue={['React', 'Angular', 'Vue', 'Svelte']}
      maxDisplayedValues={3}
      wrapPills={false}
    />
  );
}
`;

function Demo() {
  return (
    <MultiSelect
      label="Your favorite libraries"
      placeholder="Pick values"
      data={['React', 'Angular', 'Vue', 'Svelte', 'Solid', 'Preact']}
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
