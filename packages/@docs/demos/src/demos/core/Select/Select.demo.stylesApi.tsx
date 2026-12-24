import { AtIcon } from '@phosphor-icons/react';
import { Select } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { SelectStylesApi } from '@docs/styles-api';
import {
  groupedDropdownSelectors,
  inputSelectors,
  previewPopoverProps,
} from '../../../shared/styles-api';

const code = `
import { AtIcon } from '@phosphor-icons/react';
import { Select } from '@mantine/core';

function Demo() {
  return (
    <Select
      {{props}}
      dropdownOpened
      withAsterisk
      leftSection={<AtIcon size={18} />}
      label="Select"
      description="Description"
      error="Error"
      placeholder="Select"
      data={[
        { group: 'Frontend', items: ['React', 'Angular'] },
        { group: 'Backend', items: ['Node', 'Django'] },
      ]}
    />
  );
}
`;

function Demo(props: any) {
  return (
    <Select
      {...props}
      dropdownOpened
      leftSection={<AtIcon size={18} />}
      withAsterisk
      label="Select"
      description="Description"
      placeholder="Select"
      error="Error"
      comboboxProps={previewPopoverProps}
      data={[
        { group: 'Frontend', items: ['React', 'Angular'] },
        { group: 'Backend', items: ['Node', 'Django'] },
      ]}
    />
  );
}

export const stylesApi: MantineDemo = {
  type: 'styles-api',
  data: SelectStylesApi,
  selectors: [...inputSelectors, ...groupedDropdownSelectors],
  component: Demo,
  code,
  centered: true,
  maxWidth: 340,
};
