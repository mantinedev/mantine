/** @jest-environment node */
import { describe, expect, it } from '@jest/globals';
import { generateColorsMap } from '@mantine/colors-generator';
import { DEFAULT_THEME } from '@mantine/core';
import { DEFAULT_COLOR_OPTIONS } from '../../preview/color-options';
import { generatePalette, toBaseColor } from '../../preview/colors';
import { type CustomColor, loadThemeParams } from '../../preview/params';
import { getThemeEditorUrl } from './theme-editor-url';

function handoff(color: CustomColor, saved: CustomColor[] = []) {
  return loadThemeParams(
    new URL(getThemeEditorUrl(color, saved), 'https://themes.mantine.dev').searchParams
  );
}

describe('colors generator handoff', () => {
  it.each([...Object.keys(DEFAULT_THEME.colors), 'white', 'black'])(
    'transfers %s without selecting a built-in palette',
    (name) => {
      const result = handoff({ name, value: '#5474b4' });
      expect(result.primaryColor).toBe(`${name}-custom`);
      expect(result.customColors).toEqual([{ name: result.primaryColor, value: '#5474b4' }]);
    }
  );

  it('avoids overwriting a saved color, and reuses the alias when importing the same palette again', () => {
    const saved = [{ name: 'blue-custom', value: '#aabbcc' }];
    const color = { name: 'blue', value: '#5474b4' };
    const first = handoff(color, saved);
    expect(first.primaryColor).toBe('blue-custom-2');
    expect(handoff(color, [...saved, ...first.customColors!])).toEqual(first);
  });

  it('preserves custom names and round-trips negative light and dark hue angles', () => {
    const result = handoff({
      name: 'brand',
      value: toBaseColor('oklch(65% 0.2 -30)')!,
      dark: DEFAULT_COLOR_OPTIONS,
      darkValue: toBaseColor('oklch(72% 0.12 -0.25turn)')!,
    });
    expect(result.primaryColor).toBe('brand');
    expect(result.customColors).toEqual([
      {
        name: 'brand',
        value: 'oklch(0.65 0.2 330)',
        dark: DEFAULT_COLOR_OPTIONS,
        darkValue: 'oklch(0.72 0.12 270)',
      },
    ]);
  });

  it('retains translucent palettes in both schemes through the editor URL', () => {
    const light = '#00000040';
    const dark = 'rgba(0, 0, 255, 0.5)';
    const [color] = handoff({
      name: 'brand',
      value: toBaseColor(light)!,
      dark: DEFAULT_COLOR_OPTIONS,
      darkValue: toBaseColor(dark)!,
    }).customColors!;
    expect(generatePalette(color.value)?.shades).toEqual(generateColorsMap(light).colors);
    expect(generatePalette(color.darkValue!)?.shades).toEqual(generateColorsMap(dark).colors);
  });
});
