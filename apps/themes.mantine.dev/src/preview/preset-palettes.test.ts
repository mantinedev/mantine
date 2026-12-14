/** @jest-environment node */
import { describe, expect, it } from '@jest/globals';
import { cssVariablesResolver, theme } from '../presets/shelfwise/theme';
import {
  applyThemeOverrides,
  getCustomPalettes,
  getPresetThemeInfo,
  getPrimaryShades,
} from './overrides';
import { DEFAULT_OVERRIDES, loadThemeParams, serializeThemeParams } from './params';

describe('preset palette selection', () => {
  const info = getPresetThemeInfo(theme, () => 0, cssVariablesResolver);

  it('keeps a shared color for other presets without replacing or selecting a virtual backing color', () => {
    const url = serializeThemeParams({
      customColors: [{ name: 'navy', value: '#ec8053' }],
      primaryColor: 'navy',
    });
    const values = loadThemeParams(url);
    const withConflict = applyThemeOverrides(theme, values, new Map());
    expect(withConflict.colors?.navy).toEqual(theme.colors?.navy);
    expect(withConflict.primaryColor).toBe('brand');
    const generic = applyThemeOverrides({}, values, new Map());
    expect(generic.primaryColor).toBe('navy');
    expect(generic.colors?.navy).toHaveLength(10);
  });

  it('resolves the active scheme for preset and custom virtual primary palettes', () => {
    expect(getPrimaryShades(info, null, [], 'light')).toEqual(theme.colors?.navy);
    expect(getPrimaryShades(info, null, [], 'dark')).toEqual(theme.colors?.marigold);
    const palettes = getCustomPalettes(
      { ...DEFAULT_OVERRIDES, primaryColor: 'denim' },
      info.colorNames
    );
    expect(getPrimaryShades(info, 'denim', palettes, 'dark')).toEqual(
      palettes[0].darkPalette?.shades
    );
    expect(info.shadows.light.md).not.toBe(info.shadows.dark.md);
  });
});
