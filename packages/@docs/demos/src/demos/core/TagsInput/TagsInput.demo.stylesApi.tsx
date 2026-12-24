import { AtIcon } from '@phosphor-icons/react';
import { TagsInput } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { TagsInputStylesApi } from '@docs/styles-api';
import {
  groupedDropdownSelectors,
  inputSelectors,
  previewPopoverProps,
} from '../../../shared/styles-api';

const code = `
import { AtIcon } from '@phosphor-icons/react';
import { TagsInput } from '@mantine/core';

function Demo() {
  return (
    <TagsInput
      {{props}}
      dropdownOpened
      withAsterisk
      leftSection={<AtIcon size={18} />}
      label="TagsInput"
      description="Description"
      error="Error"
      placeholder="TagsInput"
      defaultValue={['First', 'Second']}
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
    <TagsInput
      {...props}
      dropdownOpened
      leftSection={<AtIcon size={18} />}
      withAsterisk
      label="TagsInput"
      description="Description"
      placeholder="TagsInput"
      defaultValue={['First', 'Second']}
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
  data: TagsInputStylesApi,
  selectors: [...inputSelectors, ...groupedDropdownSelectors, 'pill', 'inputField', 'pillsList'],
  component: Demo,
  code,
  centered: true,
  maxWidth: 340,
};
