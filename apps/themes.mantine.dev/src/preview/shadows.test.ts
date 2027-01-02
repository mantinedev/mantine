import { describe, expect, it } from '@jest/globals';
import { DEFAULT_THEME } from '@mantine/core';
import {
  createShadows,
  generateShadowLayers,
  normalizeShadowSettings,
  parseCustomShadows,
  parseShadows,
  serializeCustomShadows,
  toShadowValue,
} from './shadows';

describe('shadows', () => {
  const base = { strength: 12, size: 100, distance: 50, spread: -12 };

  it('generates contact and ambient layers', () => {
    expect(generateShadowLayers(normalizeShadowSettings({ ...base, layers: 2 }), 'md')).toEqual([
      { x: 0, y: 1, blur: 2, spread: 0, opacity: 6 },
      { x: 0, y: 3, blur: 12, spread: -1.4, opacity: 12 },
    ]);
  });

  it('moves layers horizontally with offset and removes shadows with zero opacity', () => {
    const settings = normalizeShadowSettings({ ...base, offset: 50, layers: 1 });
    expect(generateShadowLayers(settings, 'lg')).toEqual([
      { x: 3, y: 6, blur: 24, spread: -2.9, opacity: 12 },
    ]);
    expect(createShadows({ ...settings, strength: 0 }).md).toBe('none');
  });

  it('prefers custom layers over generated ones', () => {
    const settings = normalizeShadowSettings({
      custom: { sm: [{ x: 0, y: 2, blur: 4, spread: 0, opacity: 20 }] },
    });
    expect(createShadows(settings).sm).toBe('0 2px 4px 0 rgba(0, 0, 0, 0.2)');
  });

  it('converts layer opacity to rgba for hex colors and color-mix for CSS variables', () => {
    expect(toShadowValue([{ x: 0, y: 1, blur: 3, spread: 0, opacity: 10 }], '#000')).toBe(
      '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
    );
    expect(
      toShadowValue(
        [{ x: 0, y: 1, blur: 3, spread: 0, opacity: 10 }],
        'var(--mantine-color-gray-9)'
      )
    ).toBe('0 1px 3px 0 color-mix(in srgb, var(--mantine-color-gray-9) 10%, transparent)');
  });

  it('parses default Mantine shadows into layers', () => {
    const parsed = parseShadows(DEFAULT_THEME.shadows);
    expect(parsed?.color).toBe('black');
    expect(parsed?.custom.sm).toEqual([
      { x: 0, y: 1, blur: 3, spread: 0, opacity: 5 },
      { x: 0, y: 10, blur: 15, spread: -5, opacity: 5 },
      { x: 0, y: 7, blur: 7, spread: -5, opacity: 4 },
    ]);
  });

  it('parses preset shadows with a custom color and rejects unsupported values', () => {
    const parsed = parseShadows({
      ...DEFAULT_THEME.shadows,
      md: '0 18px 40px -20px rgba(22, 20, 15, 0.45), 0 3px 8px rgba(22, 20, 15, 0.08)',
    });
    expect(parsed?.color).toBe('black');
    expect(parsed?.custom.md).toEqual([
      { x: 0, y: 18, blur: 40, spread: -20, opacity: 45, color: '#16140f' },
      { x: 0, y: 3, blur: 8, spread: 0, opacity: 8, color: '#16140f' },
    ]);
    expect(parsed?.custom.sm[0]).toEqual({ x: 0, y: 1, blur: 3, spread: 0, opacity: 5 });
    expect(createShadows(normalizeShadowSettings(parsed!)).md).toBe(
      '0 18px 40px -20px rgba(22, 20, 15, 0.45), 0 3px 8px 0 rgba(22, 20, 15, 0.08)'
    );
    expect(parseShadows({ ...DEFAULT_THEME.shadows, md: 'inset 0 1px 2px #000' })).toBeNull();
    expect(
      parseShadows({
        ...DEFAULT_THEME.shadows,
        md: '0 1px 2px var(--mantine-color-gray-9)',
      })
    ).toBeNull();
  });

  it('serializes custom shadows to the URL and back', () => {
    const custom = {
      xs: [],
      md: [
        { x: 0, y: 1.5, blur: 3, spread: -1, opacity: 12.5 },
        { x: -2, y: 8, blur: 16, spread: -4, opacity: 10, color: '#16140f' as const },
      ],
    };
    const query = serializeCustomShadows(custom);
    expect(query).toBe('xs:,md:0_1.5_3_-1_12.5~-2_8_16_-4_10_16140f');
    expect(parseCustomShadows(query)).toEqual(custom);
    expect(parseCustomShadows('md:1_2_3')).toBeNull();
    expect(parseCustomShadows('huge:0_1_2_0_10')).toBeNull();
    expect(parseCustomShadows('md:0_1_2_0_10_red')).toBeNull();
  });
});
