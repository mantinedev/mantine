import { LockIcon } from '@phosphor-icons/react';
import { PasswordInput } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { PasswordInputStylesApi } from '@docs/styles-api';
import { inputSelectors } from '../../../shared/styles-api';

const code = `
import { LockIcon } from '@phosphor-icons/react';
import { PasswordInput } from '@mantine/core';

function Demo() {
  return (
    <PasswordInput
      label="Label"
      placeholder="PasswordInput"
      description="Description"
      error="Error"
      withAsterisk
      leftSection={<LockIcon size={18} />}
      {{props}}
    />
  );
}
`;

function Demo(props: any) {
  return (
    <PasswordInput
      label="Label"
      placeholder="PasswordInput"
      description="Description"
      error="Error"
      withAsterisk
      leftSection={<LockIcon size={18} />}
      {...props}
    />
  );
}

export const stylesApi: MantineDemo = {
  type: 'styles-api',
  data: PasswordInputStylesApi,
  selectors: [...inputSelectors, 'innerInput', 'visibilityToggle'],
  component: Demo,
  code,
  centered: true,
  maxWidth: 340,
};
