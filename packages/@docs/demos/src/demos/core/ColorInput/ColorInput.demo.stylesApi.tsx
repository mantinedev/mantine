import { ColorInput } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { ColorInputStylesApi, ColorPickerStylesApi } from '@docs/styles-api';
import {
  colorPickerOverlaySelectors,
  inputSelectors,
  previewPopoverProps,
} from '../../../shared/styles-api';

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
      display="grid"
      styles={{
        dropdown: { ...previewPopoverProps.styles.dropdown, width: 'fit-content', order: 1 },
      }}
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
  overlaySelectors: [...colorPickerOverlaySelectors, 'colorPreview'],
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
