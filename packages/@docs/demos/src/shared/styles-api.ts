import type { PopoverProps } from '@mantine/core';

export const inputSelectors = [
  'wrapper',
  'input',
  'section',
  'root',
  'label',
  'required',
  'description',
  'error',
];

export const groupedDropdownSelectors = ['dropdown', 'options', 'option', 'group', 'groupLabel'];

export const colorPickerOverlaySelectors = ['preview', 'saturation', 'slider', 'swatch'];

export const previewPopoverProps = {
  withinPortal: false,
  hideDetached: false,
  middlewares: { flip: false, shift: false },
  styles: {
    dropdown: { position: 'relative', top: 'auto', left: 'auto', width: '100%', marginTop: 6 },
  },
} satisfies PopoverProps;
