import { describe, expect, it } from '@jest/globals';
import { generateAgentPrompt, type AgentPromptInput } from './agent-prompt';

const input: AgentPromptInput = {
  url: 'https://themes.mantine.dev/?preset=larder&primary=orange',
  preset: { label: 'Larder', description: 'CMS for a food magazine' },
  themeExport: {
    theme: {
      primaryColor: 'orange',
      primaryShade: { light: 6, dark: 7 },
      fontFamily: "'Inter', sans-serif",
      headings: { fontFamily: "'Fraunces', serif" },
      defaultRadius: 'md',
      shadows: { md: '0 1px 2px rgba(0, 0, 0, 0.1)' },
    },
    colors: {
      brand: { virtual: { name: 'brand', light: 'brand-light', dark: 'brand-dark' } },
      'brand-light': ['#fff'],
      'brand-dark': ['#000'],
    },
    variables: { variables: {}, light: { '--mantine-color-body': '#fff' }, dark: {} },
    components: ['Button', 'Card'],
  },
  files: [
    { fileName: 'theme.ts', language: 'tsx', code: 'export const theme = createTheme({});\n' },
    { fileName: 'theme.module.css', language: 'scss', code: '.button { color: red; }\n' },
    { fileName: 'App.tsx', language: 'tsx', code: 'export default function App() {}\n' },
    { fileName: 'index.html', language: 'html', code: '<link href="fonts" />\n' },
  ],
  fonts: ['Inter', 'Fraunces'],
  styledComponents: ['Button', 'Card'],
};

describe('generateAgentPrompt', () => {
  it('includes the editor link, every file and the theme overview', () => {
    const prompt = generateAgentPrompt(input);

    expect(prompt).toContain('from the "Larder" preset (CMS for a food magazine)');
    expect(prompt).toContain(input.url);
    expect(prompt).toContain('### theme.ts\n\n```tsx\nexport const theme = createTheme({});\n```');
    expect(prompt).toContain('### theme.module.css\n\n```css\n.button { color: red; }\n```');
    expect(prompt).toContain('### index.html');
    expect(prompt).toContain(
      '- Primary color: orange, shade 6 in light and 7 in dark color scheme'
    );
    expect(prompt).toContain('- Fonts: Inter (body), Fraunces (headings)');
    expect(prompt).toContain('- Custom shadows: md');
    expect(prompt).toContain(
      '- Colors defined by the theme: brand (different shades in light and dark color scheme)\n'
    );
    expect(prompt).toContain('Pass `theme` and `cssVariablesResolver` to `MantineProvider`');
    expect(prompt).toContain('Load Inter, Fraunces from Google Fonts');
    expect(prompt).toContain('set the `variable` option');
    expect(prompt).toContain('A value missing from the theme below means the Mantine default');
    expect(prompt).toContain('postcss-preset-mantine');
  });

  it('skips fonts, styles and resolver instructions when the theme does not need them', () => {
    const prompt = generateAgentPrompt({
      ...input,
      preset: null,
      themeExport: {
        ...input.themeExport,
        theme: {},
        colors: {},
        variables: { variables: {}, light: {}, dark: {} },
      },
      files: [input.files[0], input.files[2]],
      fonts: [],
      styledComponents: [],
    });

    expect(prompt).not.toContain('preset (');
    expect(prompt).not.toContain('Google Fonts');
    expect(prompt).not.toContain('postcss-preset-mantine');
    expect(prompt).not.toContain('cssVariablesResolver');
    expect(prompt).toContain('- Fonts: Mantine default system fonts');
    expect(prompt).toContain('3. Pass `theme` to `MantineProvider`');
    expect(prompt).toContain('4. Find colors (hex values');
    expect(prompt).toContain('Recommend replacing them.');
  });

  it('uses a longer fence when a file contains a code fence', () => {
    const prompt = generateAgentPrompt({
      ...input,
      files: [{ fileName: 'theme.ts', language: 'tsx', code: 'const md = `\n```\n`;\n' }],
    });

    expect(prompt).toContain('````tsx\nconst md = `\n```\n`;\n````');
  });
});
