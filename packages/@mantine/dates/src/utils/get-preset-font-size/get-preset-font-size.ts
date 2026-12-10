import { getFontSize, rem } from '@mantine/core';

export function getPresetFontSize(size: unknown) {
  return `calc(${getFontSize(size ?? 'sm')} - ${rem(2)})`;
}
