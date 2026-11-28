import { describe, expect, it } from '@jest/globals';
import { differenceEuclidean } from 'culori';
import colorNames from '../../preview/color-names.json';
import { isVirtualBackingName } from '../../preview/params';
import { COLOR_PRESETS } from './color-presets';

const distance = differenceEuclidean('oklab');

const names = (colorNames.colors as [string, string][])
  .map(([label, value]) => ({ name: label.toLowerCase().replace(/\s+/g, '-'), value }))
  .filter((item) => !isVirtualBackingName(item.name));

function suggestName(color: string) {
  return names.reduce((best, item) =>
    distance(color, item.value) < distance(color, best.value) ? item : best
  ).name;
}

describe('@themes/color-presets', () => {
  it.each(COLOR_PRESETS)('$name matches the name suggested for its color', (preset) => {
    expect(suggestName(preset.color)).toBe(preset.name);
  });

  it('has unique names', () => {
    const presetNames = COLOR_PRESETS.map((preset) => preset.name);
    expect(new Set(presetNames).size).toBe(presetNames.length);
  });
});
