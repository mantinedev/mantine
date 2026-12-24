import { AtIcon } from '@phosphor-icons/react';
import { Textarea } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { TextareaStylesApi } from '@docs/styles-api';
import { inputSelectors } from '../../../shared/styles-api';

const code = `
import { AtIcon } from '@phosphor-icons/react';
import { Textarea } from '@mantine/core';

function Demo() {
  return (
    <Textarea
      label="Label"
      placeholder="Textarea"
      description="Description"
      error="Error"
      withAsterisk
      leftSection={<AtIcon size={18} />}
      autosize
      {{props}}
    />
  );
}
`;

function Demo(props: any) {
  return (
    <Textarea
      label="Label"
      placeholder="Textarea"
      description="Description"
      error="Error"
      withAsterisk
      leftSection={<AtIcon size={18} />}
      autosize
      {...props}
    />
  );
}

export const stylesApi: MantineDemo = {
  type: 'styles-api',
  data: TextareaStylesApi,
  selectors: inputSelectors,
  component: Demo,
  code,
  centered: true,
  maxWidth: 340,
};
