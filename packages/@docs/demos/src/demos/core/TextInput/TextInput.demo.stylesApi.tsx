import { AtIcon } from '@phosphor-icons/react';
import { TextInput } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { TextInputStylesApi } from '@docs/styles-api';
import { inputSelectors } from '../../../shared/styles-api';

const code = `
import { AtIcon } from '@phosphor-icons/react';
import { TextInput } from '@mantine/core';

function Demo() {
  return (
    <TextInput
      label="Label"
      placeholder="TextInput"
      description="Description"
      error="Error"
      withAsterisk
      leftSection={<AtIcon size={18} />}
      {{props}}
    />
  );
}
`;

function Demo(props: any) {
  return (
    <TextInput
      label="Label"
      placeholder="TextInput"
      description="Description"
      error="Error"
      withAsterisk
      leftSection={<AtIcon size={18} />}
      {...props}
    />
  );
}

export const stylesApi: MantineDemo = {
  type: 'styles-api',
  data: TextInputStylesApi,
  selectors: inputSelectors,
  component: Demo,
  code,
  centered: true,
  maxWidth: 340,
};
