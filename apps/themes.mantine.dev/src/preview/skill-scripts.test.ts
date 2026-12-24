import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { describe, expect, it, jest } from '@jest/globals';
import { SHADOW_PRESETS, applyShadowPreset } from '../components/ShadowsGenerator/shadow-presets';
import { NEUTRALS, resolveNeutral } from './neutrals';
import {
  createShadows,
  normalizeShadowSettings,
  parseCustomShadows,
  SHADOW_DEFAULTS,
} from './shadows';

jest.mock('@/preview', () => require('./shadows'), { virtual: true });

const SCRIPTS = path.resolve(__dirname, '../../../../skills/mantine-theming/scripts');

function runScript(script: string, args: string[]) {
  const result = spawnSync(process.execPath, [path.join(SCRIPTS, script), ...args], {
    encoding: 'utf8',
  });
  if (result.status !== 0) {
    throw new Error(result.stderr);
  }
  return JSON.parse(result.stdout);
}

const NEUTRAL_SELECTIONS = [
  'default',
  'warm',
  'cold',
  '#7a5c3e',
  '#abc',
  '#808080',
  '#223344',
  'oklch(0.5 0.1 200)',
];

describe('mantine-theming skill scripts', () => {
  it('generate-palette.mjs builds the same gray and dark ramps as the theme editor', () => {
    NEUTRALS.forEach((neutral) => {
      NEUTRAL_SELECTIONS.forEach((selection) => {
        const url = `https://themes.mantine.dev/?${neutral}=${encodeURIComponent(selection)}`;
        const output = runScript('generate-palette.mjs', ['--url', url]);
        expect(output.neutrals[neutral].colors).toStrictEqual(
          resolveNeutral(neutral, selection, null)
        );
      });
    });
  });

  it('generate-palette.mjs reads custom ramps', () => {
    const shades = Array.from({ length: 10 }, (_, index) => `#${String(index).repeat(6)}`);
    const url = `https://themes.mantine.dev/?gray=custom-1&gray-custom=${encodeURIComponent(`paper:${shades.join(',')}`)}`;
    const output = runScript('generate-palette.mjs', ['--url', url]);
    expect(output.neutrals.gray.colors).toStrictEqual(
      resolveNeutral('gray', 'custom-1', [{ shades }])
    );
  });

  it('generate-palette.mjs warns when a custom primary color moves primaryShade out of 5-7', () => {
    const dark = runScript('generate-palette.mjs', [
      '--url',
      'https://themes.mantine.dev/?colors=brand:%237b3f20&primary=brand',
    ]);
    expect(dark.primaryShade).toStrictEqual({ light: 9, dark: 9 });
    expect(dark.warnings[0]).toContain('colors=brand:%237b3f20:6.97.24.10.55.0');

    const pinned = runScript('generate-palette.mjs', [
      '--url',
      'https://themes.mantine.dev/?colors=brand:%237b3f20:6.97.24.10.55.0&primary=brand',
    ]);
    expect(pinned.primaryShade).toStrictEqual({ light: 6, dark: 6 });
    expect(pinned.warnings).toBeUndefined();

    const explicit = runScript('generate-palette.mjs', [
      '--url',
      'https://themes.mantine.dev/?colors=brand:%237b3f20&primary=brand&shade-light=9',
    ]);
    expect(explicit.warnings).toBeUndefined();
  });

  it('generate-shadows.mjs reproduces every shadows generator preset', () => {
    const colors = ['black', 'gray', 'primary', '#1b2a4a'] as const;
    SHADOW_PRESETS.filter((preset) => preset.name !== 'Default').forEach((preset) => {
      colors.forEach((color) => {
        const output = runScript('generate-shadows.mjs', [
          '--preset',
          preset.name.toLowerCase(),
          '--color',
          color,
        ]);
        expect(output.shadows).toStrictEqual(createShadows(applyShadowPreset(preset, color)));
      });
    });
  });

  it('generate-shadows.mjs reads shadow parameters from links', () => {
    const values = 'sm:0_1_3_0_10~0_2_8_-2_6_336699,lg:';
    const query = new URLSearchParams({
      'shadow-strength': '22',
      'shadow-size': '140',
      'shadow-offset': '-30',
      'shadow-spread': '-12',
      'shadow-layers': '3',
      'shadow-color': '#1b2a4a',
      'shadow-values': values,
    });
    const output = runScript('generate-shadows.mjs', [
      '--url',
      `https://themes.mantine.dev/slate/?${query}`,
    ]);
    expect(output.shadows).toStrictEqual(
      createShadows(
        normalizeShadowSettings({
          strength: 22,
          size: 140,
          offset: -30,
          spread: -12,
          layers: 3,
          color: '#1b2a4a',
          custom: parseCustomShadows(values)!,
        })
      )
    );

    const generator = runScript('generate-shadows.mjs', [
      '--url',
      'https://themes.mantine.dev/shadows-generator/',
    ]);
    expect(generator.shadows).toStrictEqual(createShadows(SHADOW_DEFAULTS));
  });
});
