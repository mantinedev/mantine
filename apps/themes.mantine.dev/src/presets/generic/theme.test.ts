import { describe, expect, it } from '@jest/globals';
import { isVirtualColor } from '@mantine/core';
import { theme } from './theme';

describe('generic preset theme', () => {
  it('uses black in light mode and white in dark mode for contrast', () => {
    const color = theme.colors?.contrast;
    expect(isVirtualColor(color)).toBe(true);
    expect(color).toHaveProperty('light', 'contrast-light');
    expect(color).toHaveProperty('dark', 'contrast-dark');
    expect(theme.colors?.['contrast-light']).toEqual(Array(10).fill('#000'));
    expect(theme.colors?.['contrast-dark']).toEqual(Array(10).fill('#fff'));
  });
});
