import { describe, expect, it } from '@jest/globals';
import { generateColorsAgentPrompt } from './agent-prompt';

const input = {
  url: 'https://themes.mantine.dev/colors-generator/?color=1971c2',
  name: 'ocean',
  baseShade: { light: 6, dark: 6 },
  virtualNames: null,
  file: { fileName: 'Demo.tsx', language: 'tsx', code: 'const ocean = [];\n' },
};

describe('generateColorsAgentPrompt', () => {
  it('asks to add the palette and to confirm the primary color', () => {
    const prompt = generateColorsAgentPrompt(input);

    expect(prompt).toContain('# Add ocean color to the Mantine theme');
    expect(prompt).toContain(input.url);
    expect(prompt).toContain('Add the `ocean` palette to `colors` of the theme');
    expect(prompt).toContain('`primaryShade` (shade 6)');
    expect(prompt).toContain('Ask the user whether `ocean` should become the primary color');
    expect(prompt).toContain('where the `ocean` color is meant');
    expect(prompt).toContain('as shown in `Demo.tsx`');
    expect(prompt).toContain('### Demo.tsx\n\n```tsx\nconst ocean = [];\n```');
  });

  it('describes virtual colors with different shades in light and dark color schemes', () => {
    const prompt = generateColorsAgentPrompt({
      ...input,
      virtualNames: { light: 'ocean-light', dark: 'ocean-dark' },
      baseShade: { light: 6, dark: 8 },
    });

    expect(prompt).toContain(
      'Add `ocean-light` and `ocean-dark` palettes and the `ocean` virtual color'
    );
    expect(prompt).toContain('(shade 6 in light and 8 in dark color scheme)');
  });
});
