import { Cascader } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { CascaderStylesApi } from '@docs/styles-api';
import { previewPopoverProps } from '../../../shared/styles-api';
import { data, dataCode } from './data';

const code = `
import { Cascader } from '@mantine/core';
import { data } from './data';

function Demo() {
  return (
    <Cascader
      {{props}}
      dropdownOpened
      defaultValue={['asia', 'jp', 'tokyo']}
      maxDisplayedLevels={2}
      label="Location"
      placeholder="Pick location"
      data={data}
    />
  );
}
`;

function Demo(props: any) {
  return (
    <Cascader
      {...props}
      defaultValue={['asia', 'jp', 'tokyo']}
      dropdownOpened
      maxDisplayedLevels={2}
      columnWidth="calc(50% - 12px)"
      label="Location"
      placeholder="Pick location"
      comboboxProps={previewPopoverProps}
      data={data}
    />
  );
}

export const stylesApi: MantineDemo = {
  type: 'styles-api',
  data: CascaderStylesApi,
  selectors: [
    'wrapper',
    'input',
    'section',
    'root',
    'label',
    'dropdown',
    'columnsList',
    'columnsOverflow',
    'column',
    'columnScroll',
    'columnOption',
    'columnOptionLabel',
    'columnOptionIcon',
    'columnOptionCheck',
  ],
  component: Demo,
  code,
  files: [{ code: dataCode, fileName: 'data.ts', language: 'tsx' }],
  centered: true,
  maxWidth: 340,
};
