import { AtIcon } from '@phosphor-icons/react';
import { Autocomplete } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { AutocompleteStylesApi } from '@docs/styles-api';
import {
  groupedDropdownSelectors,
  inputSelectors,
  previewPopoverProps,
} from '../../../shared/styles-api';

const code = `
import { AtIcon } from '@phosphor-icons/react';
import { Autocomplete } from '@mantine/core';

function Demo() {
  return (
    <Autocomplete
      {{props}}
      dropdownOpened
      withAsterisk
      leftSection={<AtIcon size={18} />}
      label="Autocomplete"
      description="Description"
      error="Error"
      placeholder="Autocomplete"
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
    <Autocomplete
      {...props}
      dropdownOpened
      leftSection={<AtIcon size={18} />}
      withAsterisk
      label="Autocomplete"
      description="Description"
      error="Error"
      placeholder="Autocomplete"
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
  data: AutocompleteStylesApi,
  selectors: [...inputSelectors, ...groupedDropdownSelectors],
  component: Demo,
  code,
  centered: true,
  maxWidth: 340,
};
