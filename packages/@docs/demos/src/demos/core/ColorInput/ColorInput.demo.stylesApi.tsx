import { ColorInput } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { ColorInputStylesApi, ColorPickerStylesApi } from '@docs/styles-api';
import { inputSelectors, previewPopoverProps } from '../../../shared/styles-api';

const code = `
import { ColorInput } from '@mantine/core';

function Demo() {
  return (
    <ColorInput
      popoverProps={{ opened: true }}
      label="Label"
      placeholder="ColorInput"
      description="Description"
      error="Error"
      withAsterisk
      swatches={['#000', '#fff', '#f00', '#0f0', '#00f']}
      format="rgba"
      {{props}}
    />
  );
}
`;

function Demo(props: any) {
  return (
    <ColorInput
      popoverProps={{ ...previewPopoverProps, opened: true }}
      styles={previewPopoverProps.styles}
      label="Label"
      placeholder="ColorInput"
      description="Description"
      error="Error"
      withAsterisk
      swatches={['#000', '#fff', '#f00', '#0f0', '#00f']}
      format="rgba"
      classNames={props.classNames}
    />
  );
}

export const stylesApi: MantineDemo = {
  type: 'styles-api',
  data: ColorInputStylesApi,
  selectors: [
    ...new Set([
      ...inputSelectors,
      ...Object.keys(ColorPickerStylesApi.selectors),
      'dropdown',
      'colorPreview',
    ]),
  ],
  component: Demo,
  code,
  centered: true,
  maxWidth: 340,
};
