import { describe, expect, it } from '@jest/globals';
import { generateTypographyAgentPrompt } from './agent-prompt';

const url = 'https://themes.mantine.dev/typography/?font=Inter';
const themeFile = {
  fileName: 'theme.ts',
  language: 'tsx',
  code: "export const theme = createTheme({ fontFamily: 'Inter' });\n",
};
const fontsFile = { fileName: 'index.html', language: 'html', code: '<link href="fonts" />\n' };

describe('generateTypographyAgentPrompt', () => {
  it('asks to merge typography values and load fonts', () => {
    const prompt = generateTypographyAgentPrompt({
      url,
      files: [themeFile, fontsFile],
      fonts: ['Inter'],
    });

    expect(prompt).toContain(url);
    expect(prompt).toContain('Merge the typography values of `theme.ts` into the existing theme');
    expect(prompt).toContain('Keep all other theme values');
    expect(prompt).toContain('Load Inter from Google Fonts');
    expect(prompt).toContain(
      "### theme.ts\n\n```tsx\nexport const theme = createTheme({ fontFamily: 'Inter' });\n```"
    );
    expect(prompt).toContain('### index.html');
  });

  it('skips the fonts step without Google Fonts', () => {
    const prompt = generateTypographyAgentPrompt({ url, files: [themeFile], fonts: [] });

    expect(prompt).not.toContain('Google Fonts');
    expect(prompt).toContain('3. Find font families, font sizes, line heights and font weights');
  });
});
